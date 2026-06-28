# HeroShell — Complete Product & Vision Document

---

## What Is HeroShell

HeroShell is a context-aware developer command center for Ubuntu terminals. It transforms your terminal into either a Batman Batcave operations center or a Spider-Man personal HUD — while remaining a 100% functional Linux terminal underneath. Every command you already know still works exactly the same. HeroShell adds a personality layer, an intelligence layer, and a productivity layer on top of your existing shell without replacing anything.

The core idea is simple: developers spend more time inside a terminal than almost any other tool they own, yet terminals have looked and behaved the same way for decades. They have no memory of what you were doing, no awareness of your project state, no personality, and no intelligence. HeroShell fixes all of that while giving your terminal an identity that makes you actually want to open it.

---

## The Problem We Are Solving

Every developer who works on a Linux or macOS machine faces the same invisible tax every single day. They open a terminal and it knows nothing. It does not know what project they were working on yesterday. It does not know that their Docker container went down overnight. It does not know that they have three overdue tasks sitting in their task board. It does not know that they are 4 commits behind origin. The developer has to manually check all of these things across five different tools before they can even start working.

On top of that, the terminal is visually and emotionally blank. It offers no sense of place, no personality, no identity. Every developer's terminal looks identical to every other developer's terminal. There is no joy in opening it. It is a utility, not an experience.

Meanwhile the tools that do exist for terminal customization — Oh My Zsh, Starship, Neofetch, custom aliases — are all disconnected from each other. They make your prompt look slightly nicer but they do not understand your environment, they do not synthesize information from multiple sources, they do not suggest what you should do next, and they all reset to zero every time you get a new machine.

HeroShell solves all of these problems at once.

---

## Who Will Use HeroShell

**Primary users** are developers aged 18-35 who work primarily on Linux or macOS, use the terminal daily for git, Docker, and general development work, and have enough personality to appreciate a Batman or Spider-Man themed workspace. These are people who customize their setups, who care about their tools, who share screenshots of their terminals on Reddit and Twitter, and who are always looking for the next thing that makes their workflow feel better.

**Secondary users** are students learning to code who want their terminal to feel exciting and approachable rather than intimidating. The superhero identity layer makes the terminal feel like a place they want to be rather than a tool they are forced to use. This is a genuinely underserved group — most terminal tools are designed for senior engineers and feel hostile to beginners.

**Community users** are developers who discover HeroShell on GitHub, install it because the screenshots look incredible, and then stay because the productivity tools are genuinely useful. These users become contributors — they write new themes, publish plugins to the marketplace, and share their setups online. They are the engine that makes HeroShell grow.

**The person who will not use HeroShell** is a developer who wants a completely minimal, distraction-free terminal and has no interest in personality or customization. HeroShell is not for them and that is fine.

---

## The Vision In One Paragraph

HeroShell is what happens when you treat the terminal as a product instead of a utility. It is a platform that sits on top of your existing shell — Zsh, Bash, or Fish — changes nothing about how it works, and adds a complete experience layer on top. Type `hero batman` and your terminal transforms into a Batcave operations center: cold amber text on near-black, a vault door boot sequence, tactical language across every panel, bats flying through the atmosphere layer, a surveillance feed scrolling on the side, and a prompt that reads `🦇 BATMAN@BATCAVE`. Type `hero spiderman` and everything transforms into a Spider-Man HUD: red and blue, a suit powering on, web strands in the corners, city lights twinkling below, an AI companion named Karen making remarks between your commands. Same terminal. Same commands. Completely different world.

---

## How It Works — Technical Architecture

HeroShell is built in three distinct layers that work together.

**The Experience Layer** is what people see first and what drives initial installs. It includes the theme engine that switches everything in under one second, the startup cinematic that plays on every new terminal open, the Starship-powered themed prompt, the contextual quotes engine that fires different quotes based on whether your last command succeeded or failed, and the atmospheric background effects visible in browser-based demo. This layer is built primarily with Python for the logic, Bash for the cinematic animations, and Starship for the prompt rendering. Starship is written in Rust and renders the prompt in under 10 milliseconds regardless of theme complexity.

**The Intelligence Layer** is the Context Graph — a lightweight background engine that continuously reads your environment and maintains a single unified picture of your project state. It reads from six sources simultaneously: Git for branch, dirty state, commits ahead or behind origin, and recent commit messages; Docker for running containers, health status, and restart counts; your workspace for project name detected automatically from package.json, pyproject.toml, Cargo.toml, or git remote without any manual configuration; your mission board for open tasks and overdue items; your system for CPU, RAM, disk, and process anomalies; and your session for what you were doing last time and how long ago you closed the terminal. Every command in HeroShell reads from this single source rather than rebuilding context independently. This is what makes HeroShell feel intelligent rather than just themed.

**The Action Layer** is what separates HeroShell from every other terminal customization tool. Most tools show you state — here is your git status, here is your CPU usage, here is your Docker container list. HeroShell shows you state and immediately offers numbered actions you can take on what you see. You do not just see that you are 3 commits behind origin — you see `[1] Pull 3 commits from origin` and you type `hero run 1` to execute it. You do not just see that your auth-service container is unhealthy — you see `[2] Restart auth-service container (unhealthy 12 minutes)` and you type `hero run 2`. This turns the terminal from a dashboard that you glance at into a workflow tool that you actually use.

---

## The Features

**Theme Engine** — `hero batman` or `hero spiderman` switches the entire terminal experience: Starship prompt configuration, terminal colors via OSC escape sequences, startup cinematic, themed aliases, dashboard labels, and atmospheric effects. The switch takes under one second and does not require a terminal restart.

**Startup Cinematic** — Every new terminal open plays an animated boot sequence under 3 seconds. Batman plays a vault door opening frame by frame in amber ASCII art, with systems coming online one line at a time. Spider-Man plays a suit powering on, with HUD elements snapping in from the edges and the AI companion Karen greeting you. These cinematics are the screenshots that drive installs — they are the product's marketing running on every terminal open.

**The `hero` Default Command** — The heartbeat of the entire product. Run `hero` with no arguments and you see your current project, git branch and status, Docker container health, open tasks, system health summary, and a numbered list of suggested actions. Renders in under 200 milliseconds because the Context Graph pre-computes the state in the background. This is the command users run every time they open a terminal.

**Morning Briefing Mode** — When HeroShell detects the terminal has been closed for more than 6 hours, the `hero` command automatically switches to morning briefing format. It shows what changed while you were away — new commits pushed by teammates, containers that went down overnight, disk usage crossing a threshold, overdue tasks. It then suggests the single most important first action for the day. No AI required — this is entirely deterministic logic comparing the current context against the session snapshot saved when you last closed your terminal.

**Welcome Back Mode** — For sessions under 6 hours, a compact version shows only the delta since your last session. Three lines maximum. Gets out of the way in under 4 seconds.

**hero-status** — Replaces Neofetch with a themed system diagnostics panel. Batman calls it BATCOMPUTER DIAGNOSTICS. Spider-Man calls it SPIDER-SENSE SCAN. Shows CPU with a visual bar, RAM used versus total, disk usage, uptime, kernel version, shell, and local IP — all in themed language and colors.

**hero-doctor** — Environment health check with progressive reveal, meaning the first result appears within 100 milliseconds so it never feels frozen. Scans for Zsh installation, Python version, git configuration, Docker daemon status, Starship installation, SSH keys, disk space warnings, large files in the home directory, and pending system package updates. Each check uses themed language — Batman calls a critical issue a CRITICAL ANOMALY, Spider-Man calls it an ALERT.

**Contextual Quotes Engine** — Hooks into Zsh's `precmd` function and reads the exit code of the last command. Failed command triggers a resilience quote. Successful git push triggers a victory quote. Terminal idle for over an hour triggers a presence quote. Startup triggers an initialization quote. Around 40 quotes per theme, written to feel natural to the character rather than generic motivational text.

**Session Continuity Engine** — Written to `~/.config/heroshell/session.json` when you close the terminal via the `zshexit` Zsh hook. Read when you open a new terminal. Tracks last project, last running containers, last open task count, last system state, and timestamp. Under 50 lines of code but creates the psychological effect that your terminal remembers you.

---

## The Roadmap

**Version 1 — Experience and Foundation** is what exists now. Theme engine working, Batman and Spider-Man themes complete, startup cinematic, Starship prompt integration, context graph collecting data, action engine generating suggestions, session continuity working, hero-status and hero-doctor functional, installer working on Ubuntu. The goal of Version 1 is to answer one question: does anyone care enough to install this?

**Version 2 — Daily Utility** adds the features that make developers keep HeroShell installed after the novelty wears off. hero-timeline is the signature feature of this phase — a unified chronological feed of git commits, Docker events, mission completions, system alerts, and commands with exit codes, all in one stream. Nothing else does this. Also in this phase: hero-workspace showing full project context, hero-projects listing all known repos, hero-git with smart insights beyond standard git log, hero-mission as a local CLI task board, hero-stats for personal command analytics, hero-ops for Docker monitoring, hero-watch as a real-time system monitor, and hero snapshot for shareable terminal screenshots.

**Version 3 — Platform** adds the plugin system with a permission model where every plugin declares what system access it needs before installing, the theme marketplace where the community publishes and installs themes with `hero install ironman` or `hero search anime`, a web theme builder where non-programmers can build themes visually and export JSON without writing code, and hero sync for backing up your entire configuration to a private GitHub Gist and restoring it on any machine in one command.

**Version 4 — Intelligence** adds hero-copilot, a persistent Textual side panel that reads the full Context Graph and responds to natural language with complete awareness of your current project, branch, containers, tasks, and recent commands. Batman calls it ALFRED. Spider-Man calls it KAREN. It runs on Ollama locally by default — no API key, no cloud, no privacy concerns. OpenAI and Anthropic are supported as secondary options. Also in this phase: hero-diagnose for automatic system diagnosis, hero-explain for breaking down complex commands in plain English, hero-review for AI-powered pre-push code review, and hero-suggest for automatic error recovery suggestions.

**Version 5 — Team Features** adds team workspace sharing, shared mission boards, and onboarding packages. Nothing in this phase is built speculatively — it gets built only when real users in GitHub Discussions ask for it by name.

---

## Why This Gets GitHub Stars

Terminal customization projects that succeed on GitHub share one characteristic: they have a visual moment that makes someone stop scrolling and say "I want that on my terminal." For HeroShell that moment is a 30-second screen recording showing the Batman vault door cinematic playing on terminal open, the themed prompt appearing, `hero` running and showing the action panel, and `hero batman` switching to `hero spiderman` with the theme transition animation. That recording posted to r/unixporn with a one-line install command in the caption is the entire first-wave marketing strategy.

The second wave comes from the marketplace. When `hero install ironman` works and someone posts a screenshot of their Iron Man terminal, that post drives installs organically without any effort from the project maintainer. Community-generated content is the growth engine.

The third wave comes from hero-timeline. It is the feature that gets written about in "terminal tools you didn't know you needed" articles because it genuinely does not exist anywhere else. A unified chronological feed of your entire development environment is something every developer immediately understands the value of the moment they see it.

---

## Why This Has Resume Value

HeroShell demonstrates a specific set of engineering skills that are difficult to show through typical CRUD application projects. The Context Graph requires understanding of background processes, Unix socket communication, and multi-source data aggregation. The plugin system with permission manifests requires understanding of security models and plugin architecture patterns. The Starship integration requires understanding of prompt rendering and configuration management. The Zsh hook system requires understanding of shell internals — precmd, preexec, chpwd, zshexit — that most developers have never touched. The AI provider abstraction layer requires understanding of interface design, graceful degradation, and local-versus-cloud tradeoffs.

In an interview, HeroShell generates six distinct deep technical conversations: context graph design, action engine architecture, declarative configuration system, plugin security model, AI provider abstraction, and Zsh hook internals. Each of those is a 10-minute conversation that demonstrates senior-level thinking. A Batman-themed terminal that is also a platform with a plugin marketplace and an AI copilot is a project that senior engineers remember and bring up months later.

---

## The Distribution Plan

Week 1: Publish to GitHub with a README that leads with the screen recording GIF above the fold, followed immediately by the one-line install command. Post to r/unixporn, r/commandline, and r/linux. The GIF is the entire strategy for this wave.

Week 2: Write a technical article on dev.to titled something like "I built a superhero terminal for Ubuntu and here is the architecture." Not a tutorial — a technical story about the Context Graph design, the Zsh hook system, and the decision to make actions deterministic before adding AI. This drives developer-audience traffic who read for the engineering decisions.

Week 3: Post to Hacker News Show HN with the live browser demo linked prominently above the fold. The browser demo — built with xterm.js showing the cinematic and hero panel without requiring any install — is the conversion layer that turns visitors into installers. Anyone who would otherwise think "looks cool but too much effort to try" can try it in 10 seconds in their browser.

Week 4: YouTube demo, 3-5 minutes, showing the full flow from install through morning briefing through hero-run through theme switch. Optimized for search terms like "ubuntu terminal customization" and "developer terminal setup 2025."

Ongoing: every community theme published becomes a post, every notable plugin becomes a post, hero-stats screenshots get shared organically by users, and the platform generates its own distribution once the marketplace is live.

---

## The One Sentence That Describes Everything

The goal is not a developer tool that happens to look like Batman. The goal is a Batman terminal that happens to be a developer tool.