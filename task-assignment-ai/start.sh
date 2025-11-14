#!/bin/bash
# start.sh

echo "🚀 Démarrage du service de recommandation IA..."

# Créer les dossiers nécessaires
mkdir -p cache logs

# Charger les variables d'environnement
if [ -f .env ]; then
    export $(cat .env | grep -v '^#' | xargs)
    echo "✅ Variables d'environnement chargées"
else
    echo "⚠️  Fichier .env introuvable, utilisation des valeurs par défaut"
fi

# Installer les dépendances si nécessaire
if [ ! -d "venv" ]; then
    echo "📦 Création de l'environnement virtuel..."
    python3 -m venv venv
fi

source venv/bin/activate
echo "📥 Installation des dépendances..."
pip install -r requirements.txt

# Démarrer l'application
echo "▶️  Démarrage de l'application..."
uvicorn app.main:app --host ${HOST:-0.0.0.0} --port ${PORT:-8000} --reload
