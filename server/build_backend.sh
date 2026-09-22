#!/usr/bin/env bash
set -e

# ==============================================================================
# Sri Vaishnava Panchangam — Backend Binary Builder (macOS)
# Builds standalone native executable using PyInstaller
# ==============================================================================

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo "========================================================"
echo "🕉️  Building Sri Vaishnava Panchangam Backend Binary"
echo "========================================================"

# Check Python 3
if ! command -v python3 &> /dev/null; then
    echo "⚠️  Python 3 was not found. Using client-side astronomical engine instead."
    exit 0
fi

PYTHON_VER=$(python3 -c 'import sys; print(f"{sys.version_info.major}.{sys.version_info.minor}")')
echo "✓ Detected Python version: $PYTHON_VER"

# Create virtual environment if not present
if [ ! -d "venv" ]; then
    echo "Creating Python virtual environment in $SCRIPT_DIR/venv..."
    python3 -m venv venv
fi

# Activate virtual environment
source venv/bin/activate

echo "Installing backend dependencies..."
pip install --upgrade pip
pip install -r requirements.txt

echo "Freezing backend with PyInstaller..."
pyinstaller --clean --noconfirm panchangam.spec

if [ -f "dist/panchangam-backend" ]; then
    chmod +x dist/panchangam-backend
    echo "✅ Successfully built: $SCRIPT_DIR/dist/panchangam-backend"
    ls -lh dist/panchangam-backend
else
    echo "⚠️  Binary compilation ended without error, check $SCRIPT_DIR/dist"
fi

echo "Done building backend."
