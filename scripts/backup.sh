#!/bin/sh
# Copia de seguridad fuera del repositorio: todas las ramas, etiquetas e historial en un solo archivo.
set -e
DEST="${1:-$HOME/Documents/respaldos}"
mkdir -p "$DEST"
FILE="$DEST/truco-anotador-$(date +%Y%m%d-%H%M%S).bundle"
git bundle create "$FILE" --all
git bundle verify "$FILE"
echo "Respaldo creado: $FILE"
echo "Restaurar con: git clone \"$FILE\" truco-restaurado"
