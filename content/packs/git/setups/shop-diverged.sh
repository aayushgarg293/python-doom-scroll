# Both branches moved on: menu has "Add vada pav" (menu.txt), and since
# then main got "Add prices" (prices.txt). No file is changed on both. You're on main.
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
echo "chai 15" > prices.txt
git add prices.txt
git commit -q -m "Add prices"
