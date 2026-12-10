# Next.js Beginner Guide: Saari Code Files Ek Single File Me Kaise Nikalein

Yeh guide ekdam naye beginners ke liye banayi gayi hai. Agar aap apne Next.js project ki saari `.ts` aur `.tsx` (ya CSS/Config) files ko ek hi `.txt` file me combine karna chahte hain (jaise AI ko poora code samjhane ya backup lene ke liye), to neeche diye gaye steps aur commands follow karein.

---

## Step 1: Terminal Kaise Kholein?

1. Apne project folder ko **VS Code** me kholein.
2. Keyboard par `Ctrl + ~` (ya `Ctrl + J`) dabayein, ya upar menu me **Terminal > New Terminal** par click karein.
3. **Windows Users ke liye Zaroori Tip:** VS Code me default terminal aksar **PowerShell** khulta hai, jisme `find` command kaam nahi karta.
   * Terminal ke right side me `+` icon ke paas chhote arrow (`v`) par click karein.
   * Wahan se **Git Bash** (ya agar aapne MSYS2 / WSL install kiya hai to woh) select karein.
   * *(Linux aur Mac users seedha apna default terminal use kar sakte hain).*

---

## Step 2: Essential Commands (Copy-Paste Karein)

### 1. Sirf `src` folder ki saari `.ts` aur `.tsx` files ek file me nikalne ke liye
Agar aapka saara code `src/` folder ke andar hai, to yeh command run karein:

```bash
find src -type f \( -name "*.ts" -o -name "*.tsx" \) -exec sh -c 'echo "=== $1 ===" && cat "$1" && printf "

"' _ {} \; > all_code.txt
```

### 2. Agar `src` folder nahi hai (`app/` ya `pages/` seedha root me hain)
Agar aapke project me `src` folder nahi hai, to yeh command `node_modules` aur `.next` (heavy folders) ko chhodkar baaki saari `.ts` aur `.tsx` files ko ek file me daal dega:

```bash
find . -type d \( -name "node_modules" -o -name ".next" -o -name ".git" \) -prune -o -type f \( -name "*.ts" -o -name "*.tsx" \) -exec sh -c 'echo "=== $1 ===" && cat "$1" && printf "

"' _ {} \; > all_code.txt
```

### 3. Code ke saath CSS aur `package.json` bhi include karne ke liye
Agar aap chahte hain ki `.ts`, `.tsx` ke saath `.css` aur `package.json` bhi ek hi file me aa jayein:

```bash
find . -type d \( -name "node_modules" -o -name ".next" -o -name ".git" \) -prune -o -type f \( -name "*.ts" -o -name "*.tsx" -o -name "*.css" -o -name "package.json" \) -exec sh -c 'echo "=== $1 ===" && cat "$1" && printf "

"' _ {} \; > full_project_code.txt
```

---

## Step 3: Windows PowerShell Users ke liye Alternative Command

Agar aapke system me **Git Bash** nahi hai aur aap sirf Windows ka default **PowerShell** hi use karna chahte hain, to upar wale `find` commands ki jagah yeh command run karein:

```powershell
Get-ChildItem -Path src -Recurse -Include *.ts,*.tsx | ForEach-Object { "=== $($_.FullName) ==="; Get-Content $_.FullName; "`n" } | Out-File -FilePath all_code.txt -Encoding utf8
```

*(Note: Agar `src` folder nahi hai to `-Path src` ki jagah `-Path app` ya `-Path components` likhein).*

---

## Step 4: Kuch Aur Zaroori Basic Terminal Commands (Beginners ke liye)

Terminal chalate waqt yeh basic commands har developer ko aane chahiye:

| Command | Kaam (Kya karta hai) | Example |
| :--- | :--- | :--- |
| `pwd` | Batata hai ki aap abhi kis folder me hain | `pwd` |
| `ls` | Current folder ke andar ki files aur folders dikhata hai | `ls` |
| `cd <folder>` | Kisi folder ke andar jaane ke liye | `cd src` |
| `cd ..` | Ek folder peeche (bahar) aane ke liye | `cd ..` |
| `clear` | Terminal ki screen saaf karne ke liye | `clear` |
| `wc -l <file>` | File me total kitni lines hain, yeh ginta hai | `wc -l all_code.txt` |
| `rm <file>` | Kisi file ko delete karne ke liye (dhyaan se use karein) | `rm all_code.txt` |
| `tree -I 'node_modules|.next'` | Project ka poora folder structure tree ki tarah dikhata hai | `tree -I 'node_modules|.next'` |

---

## Step 5: Output File Kahan Milegi aur Kaise Check Karein?

1. Command run hone ke baad (1-2 second lagenge), aapke project ke main (root) folder me **`all_code.txt`** naam ki ek nayi file ban jayegi.
2. VS Code ke left sidebar (Explorer) me us file par click karke check kar sakte hain.
3. Har file ke code ke upar `=== src/app/page.tsx ===` jaisa header likha hoga, jisse pata chalega ki kaunsa code kis file ka hai.
4. **Zaroori Salah:** Kaam poora hone ke baad `all_code.txt` ko delete kar dein ya `.gitignore` me daal dein, taaki yeh galti se GitHub par push na ho jaye.
