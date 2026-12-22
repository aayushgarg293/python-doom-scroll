# A chai-shop folder (not a repo): three days of orders, plus the menu and prices.
# tue.txt and wed.txt differ only on line 3 (chai, then lassi).
mkdir chai-shop
cd chai-shop
printf 'chai\nsamosa\nvada pav\nlassi\n' > menu.txt
printf 'chai 15\nsamosa 20\nvada pav 25\nlassi 40\n' > prices.txt
printf 'chai\nsamosa\nchai\nlassi\n' > mon.txt
printf 'chai\nvada pav\nchai\nsamosa\nchai\n' > tue.txt
printf 'chai\nvada pav\nlassi\nsamosa\nchai\n' > wed.txt
