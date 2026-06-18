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
                
                // Usamos tu misma credencial SSH
                sshagent(credentials: ['Credencial-GestUni']) {
                    sh '''
                        ssh -o StrictHostKeyChecking=no icin@192.168.50.22 "
                        echo '1. Entrando a la carpeta del frontend en el servidor...'
                        cd /home/icin/gestuni/prod/Frontend
                        
                        echo '2. Actualizando el código con git pull...'
                        git pull origin main
                        
                        echo '3. Instalando dependencias de Vue...'
                        npm install
                        
                        echo '4. Compilando el proyecto para producción...'
                        npm run build
                        
                        echo '5. Desplegando los archivos estáticos...'
                        # Mover los archivos de la carpeta 'dist' a la carpeta del servidor web
                        # Asegúrate de cambiar /var/www/html/gestuni por tu ruta real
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