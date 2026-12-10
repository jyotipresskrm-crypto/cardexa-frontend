### Run Command
```
npm run dev
```
###
# All code in plain txt file
```
find src -type f \( -name "*.ts" -o -name "*.tsx" \) -exec sh -c 'echo "=== $1 ===" && cat "$1" && printf "\n\n"' _ {} \; > all_code.txt

```