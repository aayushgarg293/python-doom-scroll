# Meera's open project, chai-recipes, lives on ~/upstream.git (it plays GitHub).
# ~/fork.git is Riya's fork: her own copy on the server. masala.txt has a typo
# (cardamon). Riya hasn't cloned anything yet; you're in your home folder.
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
