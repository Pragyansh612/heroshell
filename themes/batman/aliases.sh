#!/usr/bin/env bash
# Batman theme aliases — additive only, never replace standard commands

# Themed shortcuts that feel natural in the Batcave
alias batlog='tail -f'                    # tail logs like monitoring the city
alias investigate='grep -rn'              # search like a detective
alias surveillance='watch -n1'            # watch like a security feed
alias casefile='cat'                      # read a file like opening a case
alias evidence='ls -la'                   # list files like reviewing evidence
alias dispatch='ssh'                      # ssh like sending to the field
alias uplink='curl -s'                    # curl like checking the uplink
alias batstat='hero status'               # quick alias
alias batcheck='hero doctor'              # quick alias

# Useful git aliases in Batman language
alias intel='git log --oneline -10'       # recent commits like intel reports
alias secure='git stash'                  # stash like securing evidence
alias deploy='git push'                   # push like filing a report