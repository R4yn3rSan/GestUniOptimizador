pipeline {
    agent any
    
    stages {
        stage('Checkout') {
            steps {
                echo 'Descargando la última versión del frontend desde Gitea...'
                checkout scm
            }
        }
        
        stage('Construcción y Despliegue en Servidor Ubuntu') {
            steps {
                echo 'Conectando al servidor para compilar el frontend...'
                
                sshagent(credentials: ['Credencial-GestUni']) {
                    sh '''
                        ssh -o StrictHostKeyChecking=no icin@192.168.50.22 "
                        # Detiene el script inmediatamente si algún comando falla
                        set -e
                        
                        echo '1. Entrando a la carpeta del frontend en el servidor...'
                        cd /home/icin/gestuni/prod/Frontend
                        
                        echo '2. Forzando sincronización exacta con Gitea...'
                        git fetch origin
                        git reset --hard origin/main
                        
                        echo '3. Instalando dependencias de Vue...'
                        npm install
                        
                        echo '4. Compilando el proyecto para producción...'
                        npm run build
                        
                        echo '5. Desplegando los archivos estáticos en el servidor web...'
                        rm -rf /var/www/html/gestuni/*
                        cp -r dist/* /var/www/html/gestuni/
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