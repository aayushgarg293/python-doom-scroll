# You (~/chai-shop) and Arjun (~/arjun/chai-shop) each have a copy of the shop,
# shared through ~/server.git. Both are up to date. You're in yours.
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
cd ..
mkdir arjun
git clone -q server.git arjun/chai-shop
git -C arjun/chai-shop config user.name "Arjun Mehta"
git -C arjun/chai-shop config user.email arjun@example.com
cd chai-shop
