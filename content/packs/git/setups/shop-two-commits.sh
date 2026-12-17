# A repo with two commits on main: "Add menu", then "Add samosa".
mkdir chai-shop
cd chai-shop
git init -q
echo chai > menu.txt
git add menu.txt
git commit -q -m "Add menu"
echo samosa >> menu.txt
git commit -q -a -m "Add samosa"
