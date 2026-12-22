# open-project, then Riya cloned her fork: ~/chai-recipes, with origin = her
# fork (~/fork.git). Not yet linked to Meera's original. You're in it.
git init -q --bare upstream.git
mkdir meera
git init -q meera/chai-recipes
cd meera/chai-recipes
git config user.name "Meera Iyer"
git config user.email meera@example.com
printf '# Chai recipes\nRecipes for every kind of chai.\n' > README.md
printf 'Boil water and tea leaves.\nAdd ginger and cardamon.\n' > masala.txt
git add README.md masala.txt
git commit -q -m "Add masala chai"
git remote add origin ~/upstream.git
git push -q -u origin main
cd ~
git clone -q --bare upstream.git fork.git
git clone -q fork.git chai-recipes
cd chai-recipes
