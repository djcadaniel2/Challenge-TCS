# Script para hacer backup de MongoDB
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_DIR="./backups"
DB_NAME="tcs_challenge"
CONTAINER_NAME="tcs-mongodb"

mkdir -p $BACKUP_DIR
echo "Iniciando backup de MongoDB..."
docker exec $CONTAINER_NAME mongodump \
  --db=$DB_NAME \
  --out=/tmp/backup

docker cp $CONTAINER_NAME:/tmp/backup/$DB_NAME $BACKUP_DIR/$DB_NAME\_$TIMESTAMP
docker exec $CONTAINER_NAME rm -rf /tmp/backup

# Comprimir el backup
cd $BACKUP_DIR
tar -czf $DB_NAME\_$TIMESTAMP.tar.gz $DB_NAME\_$TIMESTAMP
rm -rf $DB_NAME\_$TIMESTAMP

echo "Backup completado: $BACKUP_DIR/$DB_NAME\_$TIMESTAMP.tar.gz"

# Mantener solo los últimos 5 backups
ls -t $DB_NAME*.tar.gz | tail -n +6 | xargs -r rm

echo "Backups antiguos eliminados (se mantienen los últimos 5)"