# A repo with one commit, "Add menu": menu.txt holds one line.
mkdir chai-shop
cd chai-shop
git init -q
echo chai > menu.txt
git add menu.txt
git commit -q -m "Add menu"
