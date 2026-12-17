# main and menu both changed menu.txt's first line, differently. You're on main,
# nothing merged yet. menu says "masala chai", main says "ginger chai".
mkdir chai-shop
cd chai-shop
git init -q
echo chai > menu.txt
echo samosa >> menu.txt
git add menu.txt
git commit -q -m "Add menu"
git switch -q -c menu
printf 'masala chai\nsamosa\n' > menu.txt
git commit -q -a -m "Make it masala chai"
git switch -q main
printf 'ginger chai\nsamosa\n' > menu.txt
git commit -q -a -m "Make it ginger chai"
