pipeline {
    agent any

    stages {
        stage('Checkout') {
            steps {
                echo 'Descargando la última versión del frontend desde Gitea...'
                checkout scm
            }
        }

        stage('Análisis SonarQube') {
            environment {
                // Llama al scanner usando el nombre exacto que configuraste en Jenkins Tools
                scannerHome = tool 'sonar-scanner'
            }
            steps {
                echo 'Iniciando el análisis estático de código con SonarQube...'
                // Llama al servidor usando el nombre exacto que configuraste en Jenkins System
                withSonarQubeEnv('sonarqube') {
                    sh "${scannerHome}/bin/sonar-scanner"
                }
            }
        }
        
        stage('Quality Gate') {
            steps {
                echo 'Esperando la evaluación del Quality Gate de SonarQube...'
                // Detiene el pipeline si el código no cumple con los estándares mínimos
                timeout(time: 10, unit: 'MINUTES') {
                    waitForQualityGate abortPipeline: true
                }
            }
        }

        stage('Construcción y Despliegue en Servidor Ubuntu') {
            steps {
                echo 'Conectando al servidor para compilar el frontend...'
                
                sshagent(credentials: ['Credencial-GestUni']) {
                    sh '''
                        ssh -o StrictHostKeyChecking=no icin@192.168.50.22 "
                        set -e
                        
                        echo '1. Revisando si el profe borró la carpeta del frontend...'
                        mkdir -p /home/icin/gestuni/prod
                        cd /home/icin/gestuni/prod
                        
                        # Si NO existe la carpeta con la conexión a git...
                        if [ ! -d Frontend/.git ]; then
                            echo '⚠️ La carpeta no existe. Clonando desde cero...'
                            rm -rf Frontend
                            git clone http://192.168.50.28:3000/RSanchez/GestUni-FrontEnd.git Frontend
                            cd Frontend
                        else
                            echo '✅ La carpeta ya existe. Actualizando el código...'
                            cd Frontend
                            git fetch origin
                            git reset --hard origin/main
                        fi
                        
                        echo '2. Instalando dependencias de Vue...'
                        npm install
                        
                        echo '3. Compilando el proyecto para producción...'
                        npm run build
                        
                        echo '4. Desplegando los archivos estáticos en el servidor web...'
                        sudo rm -rf /var/www/html/gestuni/*
                        sudo cp -r dist/* /var/www/html/gestuni/
                        "
                    '''
                }
            }
        }
    }
    
    post {
        success {
            echo '✅ ¡El frontend en Vue se ha compilado y desplegado correctamente!'
        }
        failure {
            echo '❌ El despliegue del frontend falló. Revisa la consola de Jenkins para ver el error.'
        }
    }
}