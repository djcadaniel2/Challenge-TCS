# Script para restaurar backup de MongoDB

if [ -z "$1" ]; then
  echo "Error: Debes especificar el archivo de backup"
  echo "Uso: ./restore.sh <archivo.tar.gz>"
  exit 1
fi

BACKUP_FILE=$1
DB_NAME="tcs_challenge"
CONTAINER_NAME="tcs-mongodb"
TEMP_DIR="./temp_restore"

echo "Restaurando backup: $BACKUP_FILE"

# Descomprimir backup
mkdir -p $TEMP_DIR
tar -xzf $BACKUP_FILE -C $TEMP_DIR

# Copiar al contenedor
docker cp $TEMP_DIR/$DB_NAME $CONTAINER_NAME:/tmp/restore

# Restaurar usando mongorestore
docker exec $CONTAINER_NAME mongorestore \
  --db=$DB_NAME \
  --drop \
  /tmp/restore

# Limpiar
docker exec $CONTAINER_NAME rm -rf /tmp/restore
rm -rf $TEMP_DIR

echo "Restauración completada"