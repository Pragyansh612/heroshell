#!/usr/bin/env bash
# Batman theme colors — sourced into active shell

export HEROSHELL_THEME="batman"
export HEROSHELL_PRIMARY="#F0C040"
export HEROSHELL_SECONDARY="#888888"
export HEROSHELL_BG="#0A0A0A"
export HEROSHELL_ALERT="#CC0000"

# Terminal color overrides (works with most terminal emulators)
# These use OSC escape sequences
printf '\e]10;#FFFFFF\a'   # foreground
printf '\e]11;#0A0A0A\a'   # background
printf '\e]12;#F0C040\a'   # cursor color

# Set terminal title
printf '\e]0;🦇 BATCAVE\a'