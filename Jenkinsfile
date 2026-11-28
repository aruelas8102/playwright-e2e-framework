// Jenkins pipeline for the Playwright suite.
// Requires the plugins: Pipeline, Docker Pipeline, Credentials Binding, JUnit and HTML Publisher.
pipeline {
  // Official Playwright image: browsers and OS dependencies already installed.
  // Keep the tag in sync with the @playwright/test version in package.json.
  agent {
    docker {
      image 'mcr.microsoft.com/playwright:v1.65.1-noble'
      args '--ipc=host' // recommended by Playwright so Chromium does not run out of shared memory
    }
  }

  parameters {
    choice(name: 'TEST_SCOPE', choices: ['all', 'smoke', 'api'], description: 'Which tests to run')
    string(name: 'UI_BASE_URL', defaultValue: 'https://www.saucedemo.com', description: 'Web app under test')
    string(name: 'API_BASE_URL', defaultValue: 'https://restful-booker.herokuapp.com', description: 'API under test')
  }

  triggers {
    cron('H 6 * * 1-5') // nightly regression on weekdays
  }

  options {
    timeout(time: 30, unit: 'MINUTES')
    disableConcurrentBuilds()
    buildDiscarder(logRotator(numToKeepStr: '30'))
  }

  environment {
    CI = 'true'
    UI_BASE_URL = "${params.UI_BASE_URL}"
    API_BASE_URL = "${params.API_BASE_URL}"
    npm_config_cache = "${WORKSPACE}/.npm" // writable npm cache inside the container
  }

  stages {
    stage('Install') {
      steps {
        sh 'npm ci'
      }
    }

    stage('Static checks') {
      parallel {
        stage('Type check') { steps { sh 'npm run typecheck' } }
        stage('Lint')       { steps { sh 'npm run lint' } }
      }
    }

    stage('E2E and API tests') {
      steps {
        // Secrets come from the Jenkins credentials store, never from the code.
        withCredentials([
          string(credentialsId: 'saucedemo-password', variable: 'SAUCE_PASSWORD'),
          string(credentialsId: 'restful-booker-password', variable: 'BOOKER_PASSWORD'),
        ]) {
          script {
            def scopeArgs = [all: '', smoke: '--grep @smoke', api: '--project=api']
            sh "npx playwright test ${scopeArgs[params.TEST_SCOPE]}"
          }
        }
      }
    }
  }

  post {
    always {
      // Test results and trends in the Jenkins UI.
      junit testResults: 'results/junit.xml', allowEmptyResults: true

      // HTML report with traces, screenshots and videos of the failures.
      publishHTML(target: [
        reportName: 'Playwright Report',
        reportDir: 'playwright-report',
        reportFiles: 'index.html',
        keepAll: true,
        alwaysLinkToLastBuild: true,
        allowMissing: true,
      ])
      archiveArtifacts artifacts: 'playwright-report/**, test-results/**', allowEmptyArchive: true
    }
  }
}
