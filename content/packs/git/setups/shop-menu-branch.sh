# Two commits on main, and a branch called menu with one more ("Add vada pav").
# You're back on main.
mkdir chai-shop
cd chai-shop
git init -q
echo chai > menu.txt
git add menu.txt
git commit -q -m "Add menu"
echo samosa >> menu.txt
git commit -q -a -m "Add samosa"
git switch -q -c menu
echo "vada pav" >> menu.txt
git commit -q -a -m "Add vada pav"
git switch -q main
