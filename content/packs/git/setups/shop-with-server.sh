# Your repo, with two commits, pushed to ~/server.git (playing GitHub's part).
# main tracks origin/main and is up to date.
git init -q --bare server.git
mkdir chai-shop
cd chai-shop
git init -q
echo chai > menu.txt
git add menu.txt
git commit -q -m "Add menu"
echo samosa >> menu.txt
git commit -q -a -m "Add samosa"
git remote add origin ../server.git
git push -q -u origin main
