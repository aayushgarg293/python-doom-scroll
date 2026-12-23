# A repo with eight commits on main. The fifth, "Add lassi", also quietly
# changes samosa's price from 20 to 200 in prices.txt.
mkdir chai-shop
cd chai-shop
git init -q
echo chai > menu.txt
git add menu.txt
git commit -q -m "Add menu"
echo "chai 15" > prices.txt
git add prices.txt
git commit -q -m "Add prices"
echo samosa >> menu.txt
echo "samosa 20" >> prices.txt
git commit -q -a -m "Add samosa"
echo "vada pav" >> menu.txt
echo "vada pav 25" >> prices.txt
git commit -q -a -m "Add vada pav"
echo lassi >> menu.txt
printf 'chai 15\nsamosa 200\nvada pav 25\nlassi 40\n' > prices.txt
git commit -q -a -m "Add lassi"
echo "Open 8 to 8" > hours.txt
git add hours.txt
git commit -q -m "Add opening hours"
echo "masala chai" >> menu.txt
git commit -q -a -m "Add masala chai"
echo "Closed on Thursdays" >> hours.txt
git commit -q -a -m "Close on Thursdays"
