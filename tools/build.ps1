param([switch]$Simple)

# Vite cleans public/app and copies the default images unless -Simple is set.
if ($Simple) {
    bun run build --mode simple
} else {
    bun run build
}
exit $LASTEXITCODE
