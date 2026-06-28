# HeroShell Zsh hooks — guards against being sourced in bash
# This file is safe to source from .bashrc — it will silently skip if not Zsh

# Only run in Zsh
if [ -z "$ZSH_VERSION" ]; then
    return 0 2>/dev/null || exit 0
fi

HEROSHELL_DIR="${HEROSHELL_DIR:-$HOME/.config/heroshell}"
HEROSHELL_INSTALL="${HEROSHELL_INSTALL:-$HOME/Desktop/codinggggg/me/heroshell}"

# Load Zsh hook system
autoload -Uz add-zsh-hook

# Source active theme colors and aliases
[[ -f "$HEROSHELL_DIR/active_colors.sh" ]] && source "$HEROSHELL_DIR/active_colors.sh"
[[ -f "$HEROSHELL_DIR/active_aliases.sh" ]] && source "$HEROSHELL_DIR/active_aliases.sh"

# Run startup cinematic on new terminal
if [[ -z "$HEROSHELL_STARTED" ]]; then
    export HEROSHELL_STARTED=1
    python3 "$HEROSHELL_INSTALL/hero" _cinematic 2>/dev/null
fi

# Session continuity — show hero panel on new terminal
if [[ -z "$HEROSHELL_SESSION_SHOWN" ]]; then
    export HEROSHELL_SESSION_SHOWN=1
    python3 "$HEROSHELL_INSTALL/hero" _session 2>/dev/null
fi

# precmd hook — runs before each prompt, captures exit code and fires context quotes
function _heroshell_precmd() {
    local _last_exit=$?
    export HEROSHELL_LAST_EXIT=$_last_exit
    # Failure quote — non-zero exit on a real command
    if [[ $_last_exit -ne 0 ]] && [[ -n "$HEROSHELL_LAST_CMD" ]]; then
        python3 "$HEROSHELL_INSTALL/hero" _quote failure 2>/dev/null
    fi
    # Git push success quote
    if [[ $_last_exit -eq 0 ]] && [[ "$HEROSHELL_LAST_CMD" == *"git push"* ]]; then
        python3 "$HEROSHELL_INSTALL/hero" _quote git_push 2>/dev/null
    fi
}
add-zsh-hook precmd _heroshell_precmd

# preexec hook — records the command about to run
function _heroshell_preexec() {
    export HEROSHELL_LAST_CMD="$1"
}
add-zsh-hook preexec _heroshell_preexec

# chpwd hook — runs on directory change
function _heroshell_chpwd() {
    rm -f "$HEROSHELL_DIR/context_cache.json" 2>/dev/null
}
add-zsh-hook chpwd _heroshell_chpwd

# zshexit hook — write session snapshot on shell exit
function _heroshell_exit() {
    python3 "$HEROSHELL_INSTALL/hero" _exit 2>/dev/null
}
zshexit_functions+=(_heroshell_exit)

# Enable Starship prompt
if command -v starship &>/dev/null; then
    eval "$(starship init zsh)"
fi