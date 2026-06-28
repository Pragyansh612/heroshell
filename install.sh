#!/usr/bin/env bash
# HeroShell installer
set -e

# Detect install directory from script location
INSTALL_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CONFIG_DIR="$HOME/.config/heroshell"
SHELL_RC=""

echo ""
echo "  ═══════════════════════════════════"
echo "  HeroShell — installing..."
echo "  Install dir: $INSTALL_DIR"
echo "  ═══════════════════════════════════"
echo ""

# Detect shell config file
if [[ -f "$HOME/.zshrc" ]]; then
    SHELL_RC="$HOME/.zshrc"
elif [[ -f "$HOME/.bashrc" ]]; then
    SHELL_RC="$HOME/.bashrc"
else
    SHELL_RC="$HOME/.zshrc"
    touch "$SHELL_RC"
fi

# Create config directory
mkdir -p "$CONFIG_DIR"

# Install system dependencies
echo "  [1/6] Installing system packages..."
sudo apt-get update -qq
sudo apt-get install -y -qq zsh python3 python3-pip curl git 2>/dev/null
echo "        ✓ done"

# Install Starship
echo "  [2/6] Installing Starship prompt..."
if ! command -v starship &>/dev/null; then
    curl -sS https://starship.rs/install.sh | sh -s -- -y 2>/dev/null
    echo "        ✓ installed"
else
    echo "        ✓ already installed"
fi

# Install Python dependencies
echo "  [3/6] Installing Python packages..."
pip3 install rich textual psutil gitpython docker requests \
    --break-system-packages -q 2>/dev/null || \
pip3 install rich textual psutil gitpython docker requests -q 2>/dev/null
echo "        ✓ done"

# Write hooks file
echo "  [4/6] Writing shell hooks..."
HOOKS_SRC="$INSTALL_DIR/core/hooks.zsh"
HOOKS_DEST="$CONFIG_DIR/hooks.zsh"

if [[ ! -f "$HOOKS_SRC" ]]; then
    echo "  ERROR: hooks.zsh not found at $HOOKS_SRC"
    echo "  Make sure all files are created before running install.sh"
    exit 1
fi

cp "$HOOKS_SRC" "$HOOKS_DEST"
sed -i "s|HEROSHELL_INSTALL:-\$HOME/heroshell|HEROSHELL_INSTALL:-$INSTALL_DIR|g" "$HOOKS_DEST"
sed -i "s|\$HOME/heroshell|$INSTALL_DIR|g" "$HOOKS_DEST"
echo "        ✓ done"

# Add to shell rc
echo "  [5/6] Adding to $SHELL_RC..."
HOOK_LINE="export HEROSHELL_INSTALL=\"$INSTALL_DIR\""
HOOK_LINE2="export PATH=\"$INSTALL_DIR:\$PATH\"  # HeroShell PATH"
HOOK_LINE3="source $CONFIG_DIR/hooks.zsh  # HeroShell"

if ! grep -q "HeroShell" "$SHELL_RC" 2>/dev/null; then
    echo "" >> "$SHELL_RC"
    echo "$HOOK_LINE" >> "$SHELL_RC"
    echo "$HOOK_LINE2" >> "$SHELL_RC"
    echo "$HOOK_LINE3" >> "$SHELL_RC"
    echo "        ✓ added to $SHELL_RC"
else
    sed -i "s|HEROSHELL_INSTALL=.*|HEROSHELL_INSTALL=\"$INSTALL_DIR\"|g" "$SHELL_RC"
    # Add PATH line if not already present
    if ! grep -q "HeroShell PATH" "$SHELL_RC" 2>/dev/null; then
        sed -i "/HEROSHELL_INSTALL/a export PATH=\"$INSTALL_DIR:\$PATH\"  # HeroShell PATH" "$SHELL_RC"
    fi
    echo "        ✓ updated in $SHELL_RC"
fi

# Set default theme (batman)
echo "  [6/6] Setting up Batman theme..."
cd "$INSTALL_DIR"
python3 "$INSTALL_DIR/hero" batman 2>/dev/null || true
echo "        ✓ done"

echo ""
echo "  ═══════════════════════════════════"
echo "  HeroShell installed successfully."
echo ""
echo "  Now run:"
echo "    source $SHELL_RC"
echo "  Then:"
echo "    hero"
echo ""
echo "  Commands:"
echo "    hero batman     — switch to Batman theme"
echo "    hero spiderman  — switch to Spider-Man theme"
echo "    hero status     — system diagnostics"
echo "    hero doctor     — health check"
echo "    hero run N      — execute suggested action N"
echo "  ═══════════════════════════════════"
echo ""