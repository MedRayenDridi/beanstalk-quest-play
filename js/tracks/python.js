/*
 * Python track. Texts are L(english, french) in the game and [english, french] in the course.
 * Code is written with String.raw so backslashes stay as they are.
 */
{
const py = String.raw;

/* Tidy, as it grows chapter by chapter */
const V3 = py`from pathlib import Path

folder = Path.home() / "Downloads"

count = 0
for path in folder.iterdir():
    if path.is_file():
        print(path.name, path.suffix)
        count = count + 1

print(f"{count} files in {folder}")`;

const V4 = py`from pathlib import Path


def category_for(path):
    suffix = path.suffix.lower()
    if suffix in [".jpg", ".jpeg", ".png", ".gif"]:
        return "Images"
    elif suffix in [".pdf", ".docx", ".txt"]:
        return "Documents"
    else:
        return "Other"


def human_size(size):
    for unit in ["B", "KB", "MB", "GB"]:
        if size < 1024:
            return f"{size:.0f} {unit}"
        size = size / 1024
    return f"{size:.1f} TB"


folder = Path.home() / "Downloads"

for path in folder.iterdir():
    if path.is_file():
        size = human_size(path.stat().st_size)
        print(f"{path.name:40} {category_for(path):10} {size}")`;

const CATS = py`CATEGORIES = {
    "Images": [".jpg", ".jpeg", ".png", ".gif", ".webp", ".heic"],
    "Documents": [".pdf", ".docx", ".txt", ".xlsx", ".pptx", ".csv"],
    "Audio": [".mp3", ".wav", ".m4a"],
    "Video": [".mp4", ".mov", ".mkv"],
    "Archives": [".zip", ".rar", ".7z", ".tar", ".gz"],
    "Code": [".py", ".java", ".js", ".html", ".css", ".json"],
}`;

const FUNCS = py`def category_for(path):
    suffix = path.suffix.lower()
    for category, suffixes in CATEGORIES.items():
        if suffix in suffixes:
            return category
    return "Other"


def human_size(size):
    for unit in ["B", "KB", "MB", "GB"]:
        if size < 1024:
            return f"{size:.0f} {unit}"
        size = size / 1024
    return f"{size:.1f} TB"`;

const V5 = py`from pathlib import Path

${CATS}


${FUNCS}


folder = Path.home() / "Downloads"
counts = {}

for path in folder.iterdir():
    if path.is_file():
        category = category_for(path)
        counts[category] = counts.get(category, 0) + 1

for category, count in sorted(counts.items()):
    print(f"{category:12} {count} file(s)")`;

const PLAN = py`def plan(folder):
    moves = []
    for path in sorted(folder.iterdir()):
        if path.is_file() and not path.name.startswith("."):
            target = folder / category_for(path) / path.name
            moves.append((path, target))
    return moves


def show(moves):
    counts = {}
    total = 0
    for source, target in moves:
        size = source.stat().st_size
        print(f"{source.name:40} -> {target.parent.name}/  ({human_size(size)})")
        counts[target.parent.name] = counts.get(target.parent.name, 0) + 1
        total = total + size
    print()
    for category, count in sorted(counts.items()):
        print(f"{category:12} {count} file(s)")
    print(f"{len(moves)} file(s), {human_size(total)} in total")`;

const V6 = py`from pathlib import Path

${CATS}


${FUNCS}


${PLAN}


folder = Path.home() / "Downloads"
moves = plan(folder)
show(moves)`;

const FREE = py`def free_name(target):
    """photo.jpg becomes photo (1).jpg when photo.jpg already exists."""
    candidate = target
    number = 1
    while candidate.exists():
        candidate = target.with_name(f"{target.stem} ({number}){target.suffix}")
        number = number + 1
    return candidate`;

const V7 = py`import shutil
from pathlib import Path

${CATS}


${FUNCS}


${FREE}


${PLAN}


def apply(moves):
    for source, target in moves:
        target.parent.mkdir(exist_ok=True)
        shutil.move(source, free_name(target))
    print(f"Moved {len(moves)} file(s).")


folder = Path.home() / "Downloads"
moves = plan(folder)
show(moves)
if moves and input("Move these files? (y/n) ").lower() == "y":
    apply(moves)`;

const MAIN8 = py`def main():
    parser = argparse.ArgumentParser(description="Sort a folder's files by type.")
    parser.add_argument("folder", help="the folder to tidy, for example ~/Downloads")
    parser.add_argument("--apply", action="store_true", help="really move the files")
    args = parser.parse_args()

    folder = Path(args.folder).expanduser()
    moves = plan(folder)
    if not moves:
        print("Nothing to tidy.")
        return
    show(moves)
    if args.apply:
        apply(moves)
    else:
        print("\nThis was a preview. Add --apply to move the files.")


if __name__ == "__main__":
    main()`;

const V8 = py`import argparse
import shutil
from pathlib import Path

${CATS}


${FUNCS}


${FREE}


${PLAN}


def apply(moves):
    for source, target in moves:
        target.parent.mkdir(exist_ok=True)
        shutil.move(source, free_name(target))
    print(f"Moved {len(moves)} file(s).")


${MAIN8}`;

const V9 = py`import argparse
import shutil
from pathlib import Path

${CATS}


${FUNCS}


${FREE}


${PLAN}


def apply(moves):
    moved = 0
    for source, target in moves:
        try:
            target.parent.mkdir(exist_ok=True)
            shutil.move(source, free_name(target))
            moved = moved + 1
        except OSError as error:
            print(f"Skipped {source.name}: {error}")
    print(f"Moved {moved} file(s).")


def main():
    parser = argparse.ArgumentParser(description="Sort a folder's files by type.")
    parser.add_argument("folder", help="the folder to tidy, for example ~/Downloads")
    parser.add_argument("--apply", action="store_true", help="really move the files")
    args = parser.parse_args()

    folder = Path(args.folder).expanduser()
    if not folder.is_dir():
        parser.error(f"{folder} is not a folder")

    moves = plan(folder)
    if not moves:
        print("Nothing to tidy.")
        return
    show(moves)
    if args.apply:
        apply(moves)
    else:
        print("\nThis was a preview. Add --apply to move the files.")


if __name__ == "__main__":
    main()`;

const V10 = py`"""Tidy: sorts the files of a folder into subfolders by type."""
import argparse
import json
import shutil
from pathlib import Path

${CATS}
UNDO_FILE = ".tidy-undo.json"


${FUNCS}


${FREE}


${PLAN}


def apply(folder, moves):
    done = []
    for source, target in moves:
        try:
            target.parent.mkdir(exist_ok=True)
            final = free_name(target)
            shutil.move(source, final)
            done.append([str(source), str(final)])
        except OSError as error:
            print(f"Skipped {source.name}: {error}")
    (folder / UNDO_FILE).write_text(json.dumps(done, indent=2))
    print(f"Moved {len(done)} file(s). Run with --undo to put them back.")


def undo(folder):
    undo_path = folder / UNDO_FILE
    if not undo_path.exists():
        print("Nothing to undo.")
        return
    moves = json.loads(undo_path.read_text())
    for source, final in reversed(moves):
        try:
            shutil.move(final, free_name(Path(source)))
        except OSError as error:
            print(f"Could not put back {Path(final).name}: {error}")
    undo_path.unlink()
    print(f"Put back {len(moves)} file(s).")


def main():
    parser = argparse.ArgumentParser(description="Sort a folder's files by type.")
    parser.add_argument("folder", help="the folder to tidy, for example ~/Downloads")
    parser.add_argument("--apply", action="store_true", help="really move the files")
    parser.add_argument("--undo", action="store_true", help="put the last moves back")
    args = parser.parse_args()

    folder = Path(args.folder).expanduser()
    if not folder.is_dir():
        parser.error(f"{folder} is not a folder")

    if args.undo:
        undo(folder)
        return
    moves = plan(folder)
    if not moves:
        print("Nothing to tidy.")
        return
    show(moves)
    if args.apply:
        apply(folder, moves)
    else:
        print("\nThis was a preview. Add --apply to move the files.")


if __name__ == "__main__":
    main()`;

const TEST = py`from pathlib import Path

from tidy import category_for, free_name, human_size, plan


def test_category_for():
    assert category_for(Path("photo.JPG")) == "Images"
    assert category_for(Path("notes.txt")) == "Documents"
    assert category_for(Path("mystery.xyz")) == "Other"


def test_human_size():
    assert human_size(500) == "500 B"
    assert human_size(2048) == "2 KB"


def test_free_name(tmp_path):
    (tmp_path / "a.txt").write_text("x")
    assert free_name(tmp_path / "a.txt").name == "a (1).txt"


def test_plan_skips_hidden_files_and_folders(tmp_path):
    (tmp_path / "song.mp3").write_text("x")
    (tmp_path / ".hidden").write_text("x")
    (tmp_path / "old").mkdir()
    moves = plan(tmp_path)
    assert [target.parent.name for _, target in moves] == ["Audio"]`;

const RUN = { mac:'python3 tidy.py', win:'py tidy.py' };
const RUNA = (args, out) => ({ mac:'python3 tidy.py ' + args, win:'py tidy.py ' + args.replace('~/Downloads', '$HOME\\Downloads').replace('~/tidy-test', '$HOME\\tidy-test'), out });

TRACK_DEFS.push({
id: 'python', name: 'Python', icon: 'snake',
palette: { c:'#ffd43b', ink:'#1d2c47', tint:'#3776ab' },
tagline: L('Simple, readable and everywhere: scripts, data, automation.', 'Simple, lisible et partout : scripts, données, automatisation.'),
courseTitle: ['Python from zero', 'Python à partir de zéro'],
intro: ['Learn Python by building Tidy, a tool that sorts your messy Downloads folder by type. It shows a preview first, never overwrites a file, and can undo everything.', 'Apprends Python en construisant Tidy, un outil qui range ton dossier Téléchargements par type. Il montre d\'abord un aperçu, n\'écrase jamais un fichier et peut tout annuler.'],
example: 'examples/python-tidy',
areaIcons: ['terminal', 'braces', 'checks', 'link', 'list', 'alert'],
chapterIcons: ['rocket', 'braces', 'list', 'link', 'data', 'checks', 'box', 'terminal', 'alert', 'inbox', 'flask'],

worlds: [
{
  id: 'p-start', name: L('First steps', 'Premiers pas'), sub: L('Run Python and print things', 'Lancer Python et afficher des choses'), boss: 'IndentationError',
  taunt: L('One space too many and nothing works.', 'Un espace de trop et plus rien ne marche.'),
  levels: [
  { name: L('Hello, Python', 'Bonjour, Python'), steps: [
    { t:'learn', scene:'pyrun', h:L('Python reads your file from top to bottom', 'Python lit ton fichier de haut en bas'), p:L('Write instructions in a `.py` file and run it with `python3` on Mac or `py` on Windows. No compiling step.', 'Écris des instructions dans un fichier `.py` et lance-le avec `python3` sur Mac ou `py` sous Windows. Pas d\'étape de compilation.'), code:'print("Hello!")\nprint("Bye!")' },
    { t:'pick', q:L('What does `print` do?', 'À quoi sert `print` ?'), o:[L('Shows a value in the terminal','Affiche une valeur dans le terminal'),L('Sends the file to a printer','Envoie le fichier à une imprimante'),L('Saves the file','Enregistre le fichier'),L('Starts Python','Lance Python')], w:L('It writes the value and goes to a new line.', 'Il écrit la valeur et passe à la ligne.') },
    { t:'fill', q:L('Print Hello.', 'Affiche Hello.'), code:'§("Hello")', a:['print'], x:['echo','println','say'], w:L('No semicolon needed in Python.', 'Pas besoin de point-virgule en Python.') },
    { t:'pick', q:L('Which command runs `tidy.py` on Windows?', 'Quelle commande lance `tidy.py` sous Windows ?'), o:['py tidy.py','run tidy.py','python3 tidy','java tidy.py'], w:L('`py` is the Python launcher on Windows. On Mac it is `python3 tidy.py`.', '`py` est le lanceur Python de Windows. Sur Mac, c\'est `python3 tidy.py`.') },
    { t:'order', q:L('Put the steps in order.', 'Remets les étapes dans l\'ordre.'), a:[L('Write tidy.py','Écrire tidy.py'),L('Open a terminal in its folder','Ouvrir un terminal dans son dossier'),L('Run python3 tidy.py','Lancer python3 tidy.py'),L('Read the output','Lire le résultat')], w:L('Python runs the file directly.', 'Python exécute le fichier directement.') },
    { t:'bug', q:L('This crashes with a SyntaxError. Tap the line.', 'Ceci plante avec une SyntaxError. Touche la ligne.'), code:['print("Start")','print("Middle)','print("End")'], b:1, w:L('The closing quote is missing.', 'Il manque le guillemet fermant.') },
  ]},
  { name: L('Indentation', 'L\'indentation'), steps: [
    { t:'learn', h:L('Spaces are part of the code', 'Les espaces font partie du code'), p:L('Python has no braces. The lines that belong to an `if` or a loop are pushed in by 4 spaces, after a line ending in `:`.', 'Python n\'a pas d\'accolades. Les lignes qui appartiennent à un `if` ou une boucle sont décalées de 4 espaces, après une ligne qui finit par `:`.'), code:'if 3 > 2:\n    print("inside")\nprint("outside")' },
    { t:'pick', q:L('What ends the block of an `if`?', 'Qu\'est-ce qui termine le bloc d\'un `if` ?'), o:[L('The first line that is not indented','La première ligne non décalée'),L('A closing brace','Une accolade fermante'),L('The word end','Le mot end'),L('A semicolon','Un point-virgule')], w:L('Going back to the left closes the block.', 'Revenir à gauche ferme le bloc.') },
    { t:'bug', q:L('IndentationError. Tap the line.', 'IndentationError. Touche la ligne.'), code:['if size > 1000:','print("big file")'], b:1, w:L('The line inside the if needs 4 spaces in front.', 'La ligne dans le if a besoin de 4 espaces devant.') },
    { t:'fill', q:L('Finish the condition line.', 'Termine la ligne de condition.'), code:'if count > 0§\n    print("files found")', a:[':'], x:[';','{','then'], w:L('A colon opens every block in Python.', 'Un deux-points ouvre chaque bloc en Python.') },
    { t:'pick', q:L('How many spaces does Python style use per level?', 'Combien d\'espaces par niveau dans le style Python ?'), o:['4','2','8','1'], w:L('Four spaces, never a mix of tabs and spaces.', 'Quatre espaces, jamais un mélange de tabulations et d\'espaces.') },
    { t:'order', q:L('Print “big” only for big files, then always print “done”.', 'Affiche « big » seulement pour les gros fichiers, puis toujours « done ».'), a:['if size > 1000:','    print("big")','print("done")'], w:L('The last line is back on the left, so it always runs.', 'La dernière ligne est revenue à gauche, elle s\'exécute toujours.') },
  ]},
  { name: L('Comments and the REPL', 'Commentaires et REPL'), steps: [
    { t:'learn', h:L('# starts a comment', '# commence un commentaire'), p:L('Python ignores everything after `#` on a line. Use comments to say why, not what.', 'Python ignore tout ce qui suit `#` sur une ligne. Utilise les commentaires pour dire pourquoi, pas quoi.'), code:'# Skip hidden files like .DS_Store\nif not name.startswith("."):\n    print(name)' },
    { t:'learn', h:L('Try things in the REPL', 'Essaie dans le REPL'), p:L('Type `python3` alone and press Enter. You get `>>>`: type any line and see the result at once. `exit()` leaves.', 'Tape `python3` seul et appuie sur Entrée. Tu obtiens `>>>` : tape une ligne et vois le résultat tout de suite. `exit()` pour sortir.'), code:'>>> 2 + 3\n5\n>>> "tidy".upper()\n\'TIDY\'' },
    { t:'pick', q:L('What does `>>>` mean in the terminal?', 'Que veut dire `>>>` dans le terminal ?'), o:[L('Python is waiting for a line to run','Python attend une ligne à exécuter'),L('An error happened','Une erreur est survenue'),L('The file is saving','Le fichier s\'enregistre'),L('Python is installing','Python s\'installe')], w:L('That prompt is the REPL: Read, Evaluate, Print, Loop.', 'Cette invite est le REPL : lire, évaluer, afficher, recommencer.') },
    { t:'pick', q:L('`print("a", "b")` shows…', '`print("a", "b")` affiche…'), o:['a b','ab','a, b','"a" "b"'], w:L('print puts a space between its values.', 'print met un espace entre ses valeurs.') },
    { t:'fill', q:L('Turn this line into a comment.', 'Transforme cette ligne en commentaire.'), code:'§ print("debug")', a:['#'], x:['//','--','/*'], w:L('Python uses # for comments.', 'Python utilise # pour les commentaires.') },
    { t:'match', q:L('Match the tool to its use.', 'Associe l\'outil à son usage.'), a:[['python3 tidy.py',L('Run a file','Lancer un fichier')],['python3',L('Open the REPL','Ouvrir le REPL')],['exit()',L('Leave the REPL','Quitter le REPL')],['#',L('Write a comment','Écrire un commentaire')]] },
  ]},
  ]
},
{
  id: 'p-values', name: L('Values and text', 'Valeurs et texte'), sub: L('Variables, numbers and f-strings', 'Variables, nombres et f-strings'), boss: 'TypeError',
  taunt: L('"3" + 4? I refuse.', '"3" + 4 ? Je refuse.'),
  levels: [
  { name: L('Variables', 'Variables'), steps: [
    { t:'learn', scene:'pyvars', h:L('A name for a value', 'Un nom pour une valeur'), p:L('`=` puts a value behind a name. No type to declare: Python knows from the value.', '`=` met une valeur derrière un nom. Pas de type à déclarer : Python le sait d\'après la valeur.'), code:'name = "photo.jpg"\nsize = 2048\nhidden = False' },
    { t:'match', q:L('Match each value to its type.', 'Associe chaque valeur à son type.'), a:[['42','int'],['3.5','float'],['"hi"','str'],['True','bool']] },
    { t:'fill', q:L('Count one more file.', 'Compte un fichier de plus.'), code:'count = 0\ncount §= 1', a:['+'], x:['-','*','='], w:L('`count += 1` is short for `count = count + 1`.', '`count += 1` est le raccourci de `count = count + 1`.') },
    { t:'pick', q:L('Which name follows Python style?', 'Quel nom suit le style Python ?'), o:['file_count','FileCount','file-count','2files'], w:L('Lowercase words joined by underscores: snake_case.', 'Des mots en minuscules reliés par des tirets bas : snake_case.') },
    { t:'pick', q:L('`x = 5` then `x = "five"`. Allowed?', '`x = 5` puis `x = "five"`. Autorisé ?'), o:[L('Yes, a name can point to any value','Oui, un nom peut désigner n\'importe quelle valeur'),L('No, x is an int forever','Non, x est un int pour toujours'),L('Only inside a function','Seulement dans une fonction'),L('Only with var','Seulement avec var')], w:L('Allowed, but confusing. Keep one kind of value per name.', 'Autorisé, mais déroutant. Garde un seul genre de valeur par nom.') },
    { t:'bug', q:L('NameError. Tap the line.', 'NameError. Touche la ligne.'), code:['total = 0','total = total + size','print(totl)'], b:2, w:L('totl is a typo for total.', 'totl est une faute de frappe pour total.') },
  ]},
  { name: L('Numbers', 'Les nombres'), steps: [
    { t:'learn', h:L('int and float', 'int et float'), p:L('Whole numbers are `int`, decimals are `float`. `/` always gives a float, `//` cuts to a whole number.', 'Les entiers sont des `int`, les décimaux des `float`. `/` donne toujours un float, `//` coupe à un entier.'), code:'7 / 2    # 3.5\n7 // 2   # 3\n7 % 2    # 1\n2 ** 10  # 1024' },
    { t:'pick', q:L('What is `2048 / 1024`?', 'Combien vaut `2048 / 1024` ?'), o:['2.0','2','20','1'], w:L('`/` always gives a float.', '`/` donne toujours un float.') },
    { t:'match', q:L('Match each operator.', 'Associe chaque opérateur.'), a:[['//',L('Whole division','Division entière')],['%',L('Remainder','Reste')],['**',L('Power','Puissance')],['/',L('Division','Division')]] },
    { t:'fill', q:L('How many whole kilobytes in 5000 bytes?', 'Combien de kilo-octets entiers dans 5000 octets ?'), code:'kb = 5000 § 1024   # 4', a:['//'], x:['/','%','**'], w:L('`//` drops the decimals.', '`//` supprime les décimales.') },
    { t:'pick', q:L('`int("42") + 1` gives…', '`int("42") + 1` donne…'), o:['43','"421"',L('An error','Une erreur'),'42'], w:L('`int()` turns text into a number.', '`int()` transforme du texte en nombre.') },
    { t:'bug', q:L('TypeError: can only concatenate str. Tap the line.', 'TypeError: can only concatenate str. Touche la ligne.'), code:['count = 3','message = "Files: " + count','print(message)'], b:1, w:L('Use str(count), or better, an f-string.', 'Utilise str(count), ou mieux, une f-string.') },
  ]},
  { name: L('Text and f-strings', 'Texte et f-strings'), steps: [
    { t:'learn', h:L('f-strings put values in text', 'Les f-strings mettent des valeurs dans le texte'), p:L('Put `f` before the quotes and any `{name}` inside is replaced by its value. After `:` you can format it.', 'Mets `f` avant les guillemets et chaque `{nom}` à l\'intérieur est remplacé par sa valeur. Après `:` tu peux la formater.'), code:'size = 1536.2\nprint(f"{size:.1f} KB")   # 1536.2 KB\nprint(f"{\'name\':10}|")    # name      |' },
    { t:'fill', q:L('Show the count in the sentence.', 'Affiche le nombre dans la phrase.'), code:'print(§"{count} files")', a:['f'], x:['$','r','%'], w:L('Without the f, you would print the braces as they are.', 'Sans le f, tu afficherais les accolades telles quelles.') },
    { t:'match', q:L('Match each string method.', 'Associe chaque méthode de texte.'), a:[['.lower()',L('Small letters','Minuscules')],['.strip()',L('Remove spaces at the ends','Enlever les espaces aux bouts')],['.startswith(".")',L('Begins with a dot?','Commence par un point ?')],['.split(",")',L('Cut into a list','Couper en liste')]] },
    { t:'pick', q:L('`"Photo.JPG".lower().endswith(".jpg")` is…', '`"Photo.JPG".lower().endswith(".jpg")` vaut…'), o:['True','False',L('An error','Une erreur'),'".jpg"'], w:L('lower() first makes it photo.jpg.', 'lower() le transforme d\'abord en photo.jpg.') },
    { t:'pick', q:L('`f"{3.14159:.2f}"` gives…', '`f"{3.14159:.2f}"` donne…'), o:['3.14','3.14159','3','3.1'], w:L('.2f means two digits after the point.', '.2f veut dire deux chiffres après la virgule.') },
    { t:'learn', h:L('input() asks the user', 'input() interroge l\'utilisateur'), p:L('It shows a question, waits for Enter, and always gives back text.', 'Il affiche une question, attend Entrée, et renvoie toujours du texte.'), code:'answer = input("Move files? (y/n) ")\nif answer.lower() == "y":\n    print("Moving")' },
  ]},
  ]
},
{
  id: 'p-flow', name: L('Decisions and loops', 'Décisions et boucles'), sub: L('if, for, while and range', 'if, for, while et range'), boss: 'Off-by-One',
  taunt: L('range(10) stops at 9. Did you know?', 'range(10) s\'arrête à 9. Tu savais ?'),
  levels: [
  { name: L('if, elif, else', 'if, elif, else'), steps: [
    { t:'learn', h:L('Choose with if, elif, else', 'Choisis avec if, elif, else'), p:L('Python checks each condition in order and runs the first block that is true.', 'Python vérifie chaque condition dans l\'ordre et exécute le premier bloc vrai.'), code:'if suffix == ".jpg":\n    category = "Images"\nelif suffix == ".pdf":\n    category = "Documents"\nelse:\n    category = "Other"' },
    { t:'match', q:L('Match each comparison.', 'Associe chaque comparaison.'), a:[['==',L('Equal','Égal')],['!=',L('Not equal','Différent')],['in',L('Is inside','Est dedans')],['not',L('The opposite','Le contraire')]] },
    { t:'fill', q:L('Second choice, then everything else.', 'Deuxième choix, puis tout le reste.'), code:'if size > 1000:\n    print("big")\n§ size > 100:\n    print("medium")\n§:\n    print("small")', a:['elif','else'], x:['else if','otherwise'], w:L('Python writes elif, not else if.', 'Python écrit elif, pas else if.') },
    { t:'pick', q:L('`".png" in [".jpg", ".png"]` is…', '`".png" in [".jpg", ".png"]` vaut…'), o:['True','False','1','".png"'], w:L('`in` checks if a value is in a list.', '`in` vérifie si une valeur est dans une liste.') },
    { t:'bug', q:L('This always prints Images. Tap the line.', 'Ceci affiche toujours Images. Touche la ligne.'), code:['suffix = ".pdf"','if suffix = ".jpg":','    print("Images")'], b:1, w:L('One = assigns. Comparing needs ==. Python refuses this line.', 'Un seul = affecte. Comparer demande ==. Python refuse cette ligne.') },
    { t:'pick', q:L('`size > 10 and size < 100` with size = 50 is…', '`size > 10 and size < 100` avec size = 50 vaut…'), o:['True','False','50',L('An error','Une erreur')], w:L('Both are true. You can also write 10 < size < 100.', 'Les deux sont vraies. Tu peux aussi écrire 10 < size < 100.') },
  ]},
  { name: L('for loops', 'Les boucles for'), steps: [
    { t:'learn', scene:'pyloop', h:L('for goes through each item', 'for parcourt chaque élément'), p:L('No counter to manage: `for name in names` gives you each item in turn.', 'Aucun compteur à gérer : `for name in names` te donne chaque élément à tour de rôle.'), code:'for path in folder.iterdir():\n    print(path.name)' },
    { t:'learn', h:L('range counts for you', 'range compte pour toi'), p:L('`range(3)` gives 0, 1, 2. It stops before the number you give.', '`range(3)` donne 0, 1, 2. Il s\'arrête avant le nombre donné.'), code:'for i in range(3):\n    print(i)   # 0 1 2' },
    { t:'pick', q:L('`list(range(2, 5))` is…', '`list(range(2, 5))` vaut…'), o:['[2, 3, 4]','[2, 3, 4, 5]','[2, 5]','[3, 4, 5]'], w:L('Start included, end left out.', 'Le début inclus, la fin exclue.') },
    { t:'fill', q:L('Print every file name.', 'Affiche chaque nom de fichier.'), code:'§ path § folder.iterdir():\n    print(path.name)', a:['for','in'], x:['each','of'], w:L('`for item in collection:`', '`for élément in collection:`') },
    { t:'order', q:L('Count the files in a folder.', 'Compte les fichiers d\'un dossier.'), a:['count = 0','for path in folder.iterdir():','    if path.is_file():','        count += 1','print(count)'], w:L('Each level of indentation is one level deeper in the logic.', 'Chaque niveau d\'indentation est un niveau plus profond dans la logique.') },
    { t:'pick', q:L('Where does `print(count)` go to show the total once?', 'Où placer `print(count)` pour afficher le total une seule fois ?'), o:[L('After the loop, not indented','Après la boucle, sans décalage'),L('Inside the loop','Dans la boucle'),L('Before the loop','Avant la boucle'),L('Inside the if','Dans le if')], w:L('Inside the loop, it would print at every file.', 'Dans la boucle, il s\'afficherait à chaque fichier.') },
  ]},
  { name: L('while and break', 'while et break'), steps: [
    { t:'learn', h:L('while repeats until false', 'while répète jusqu\'à ce que ce soit faux'), p:L('Use it when you do not know how many turns you need. `break` leaves at once.', 'Utilise-le quand tu ne sais pas combien de tours il faut. `break` sort immédiatement.'), code:'number = 1\nwhile Path(f"photo ({number}).jpg").exists():\n    number += 1' },
    { t:'pick', q:L('Which loop fits “find a free name, try 1, 2, 3… until one is free”?', 'Quelle boucle pour « trouver un nom libre, essayer 1, 2, 3… jusqu\'à en trouver un » ?'), o:['while','for i in range(3)',L('No loop','Pas de boucle'),'if'], w:L('You stop when the condition changes, not after a fixed count.', 'Tu t\'arrêtes quand la condition change, pas après un nombre fixe.') },
    { t:'bug', q:L('This never stops. Tap the line.', 'Ceci ne s\'arrête jamais. Touche la ligne.'), code:['number = 1','while number < 5:','    print(number)'], b:2, w:L('number never changes. Add `number += 1` in the loop.', 'number ne change jamais. Ajoute `number += 1` dans la boucle.') },
    { t:'fill', q:L('Stop at the first big file.', 'Arrête-toi au premier gros fichier.'), code:'for size in sizes:\n    if size > 1000:\n        §', a:['break'], x:['stop','exit','return 0'], w:L('break leaves the loop right away.', 'break quitte la boucle tout de suite.') },
    { t:'match', q:L('Match the word to what it does in a loop.', 'Associe le mot à son effet dans une boucle.'), a:[['break',L('Leave the loop','Quitter la boucle')],['continue',L('Skip to the next turn','Passer au tour suivant')],['range(n)',L('Count from 0 to n-1','Compter de 0 à n-1')],['while',L('Repeat while true','Répéter tant que c\'est vrai')]] },
    { t:'pick', q:L('`for i in range(5):` how many turns?', '`for i in range(5):` combien de tours ?'), o:['5','4','6','0'], w:L('0, 1, 2, 3, 4.', '0, 1, 2, 3, 4.') },
  ]},
  ]
},
{
  id: 'p-functions', name: L('Functions', 'Fonctions'), sub: L('def, parameters and return', 'def, paramètres et return'), boss: 'Spaghetti Code',
  taunt: L('Why use functions? Copy, paste, repeat.', 'Pourquoi des fonctions ? Copier, coller, recommencer.'),
  levels: [
  { name: L('def and return', 'def et return'), steps: [
    { t:'learn', scene:'pyfunc', h:L('A function is a named recipe', 'Une fonction est une recette nommée'), p:L('`def` creates it, the parameters are its ingredients, `return` sends back the result.', '`def` la crée, les paramètres sont ses ingrédients, `return` renvoie le résultat.'), code:'def category_for(path):\n    if path.suffix == ".jpg":\n        return "Images"\n    return "Other"' },
    { t:'fill', q:L('Create a function that doubles a number.', 'Crée une fonction qui double un nombre.'), code:'§ double(n):\n    § n * 2', a:['def','return'], x:['function','give'], w:L('`def name(parameters):` then `return value`.', '`def nom(paramètres):` puis `return valeur`.') },
    { t:'pick', q:L('A function with no `return` gives back…', 'Une fonction sans `return` renvoie…'), o:['None','0','""',L('An error','Une erreur')], w:L('None means “nothing”.', 'None veut dire « rien ».') },
    { t:'bug', q:L('This prints None. Tap the line.', 'Ceci affiche None. Touche la ligne.'), code:['def area(w, h):','    w * h','print(area(3, 4))'], b:1, w:L('The result is computed but never returned. Write `return w * h`.', 'Le résultat est calculé mais jamais renvoyé. Écris `return w * h`.') },
    { t:'pick', q:L('What happens to the lines after `return` in the same function?', 'Que deviennent les lignes après `return` dans la même fonction ?'), o:[L('They never run','Elles ne s\'exécutent jamais'),L('They run after','Elles s\'exécutent après'),L('They run first','Elles s\'exécutent avant'),L('They cause an error','Elles causent une erreur')], w:L('return leaves the function at once.', 'return quitte la fonction immédiatement.') },
    { t:'order', q:L('Write and use a function.', 'Écris et utilise une fonction.'), a:['def greet(name):','    return f"Hello {name}"','message = greet("Lina")','print(message)'], w:L('Define first, call after.', 'Définir d\'abord, appeler ensuite.') },
  ]},
  { name: L('Parameters', 'Paramètres'), steps: [
    { t:'learn', h:L('Defaults and names', 'Valeurs par défaut et noms'), p:L('A parameter can have a default value. When calling, you can name the arguments to make the call clearer.', 'Un paramètre peut avoir une valeur par défaut. À l\'appel, tu peux nommer les arguments pour plus de clarté.'), code:'def human_size(size, decimals=0):\n    ...\n\nhuman_size(2048)\nhuman_size(2048, decimals=1)' },
    { t:'pick', q:L('`def f(a, b=2): return a + b` then `f(5)` gives…', '`def f(a, b=2): return a + b` puis `f(5)` donne…'), o:['7','5',L('An error','Une erreur'),'52'], w:L('b takes its default value 2.', 'b prend sa valeur par défaut 2.') },
    { t:'fill', q:L('Give the parameter a default of 10.', 'Donne au paramètre une valeur par défaut de 10.'), code:'def top(items, count§10):\n    return items[:count]', a:['='], x:[':','==','->'], w:L('`name=value` in the def line.', '`nom=valeur` dans la ligne def.') },
    { t:'pick', q:L('Can a function return two values?', 'Une fonction peut-elle renvoyer deux valeurs ?'), o:[L('Yes, as a tuple: return a, b','Oui, en tuple : return a, b'),L('No, never','Non, jamais'),L('Only numbers','Seulement des nombres'),L('Only with print','Seulement avec print')], w:L('Then unpack them: `name, size = info()`.', 'Puis déballe-les : `name, size = info()`.') },
    { t:'match', q:L('Match the word.', 'Associe le mot.'), a:[[L('Parameter','Paramètre'),L('Name in the def line','Nom dans la ligne def')],[L('Argument','Argument'),L('Value given when calling','Valeur donnée à l\'appel')],[L('Default','Défaut'),L('Used if nothing is given','Utilisé si rien n\'est donné')],['return',L('Sends the result back','Renvoie le résultat')]] },
    { t:'bug', q:L('TypeError: missing 1 required argument. Tap the line.', 'TypeError: missing 1 required argument. Touche la ligne.'), code:['def move(source, target):','    print(source, "->", target)','move("a.jpg")'], b:2, w:L('move needs two arguments.', 'move a besoin de deux arguments.') },
  ]},
  { name: L('Modules and main', 'Modules et main'), steps: [
    { t:'learn', h:L('import brings in more tools', 'import apporte plus d\'outils'), p:L('Python ships with many modules: `pathlib` for paths, `shutil` to move files, `json` to save data.', 'Python fournit beaucoup de modules : `pathlib` pour les chemins, `shutil` pour déplacer des fichiers, `json` pour enregistrer des données.'), code:'import shutil\nfrom pathlib import Path\n\nshutil.move("a.jpg", "Images/a.jpg")' },
    { t:'pick', q:L('`from pathlib import Path` lets you write…', '`from pathlib import Path` te permet d\'écrire…'), o:['Path("x")','pathlib("x")','import Path','Path.import()'], w:L('The name Path is now available directly.', 'Le nom Path est maintenant disponible directement.') },
    { t:'learn', h:L('if __name__ == "__main__"', 'if __name__ == "__main__"'), p:L('This block runs only when you start the file directly, not when another file imports it, for example a test.', 'Ce bloc s\'exécute seulement quand tu lances le fichier directement, pas quand un autre fichier l\'importe, par exemple un test.'), code:'def main():\n    print("Tidy")\n\nif __name__ == "__main__":\n    main()' },
    { t:'pick', q:L('Why put the start in `main()` behind that if?', 'Pourquoi mettre le démarrage dans `main()` derrière ce if ?'), o:[L('So tests can import the functions without running the tool','Pour que les tests importent les fonctions sans lancer l\'outil'),L('Python requires it','Python l\'exige'),L('It is faster','C\'est plus rapide'),L('To hide the code','Pour cacher le code')], w:L('Importing tidy.py would otherwise move files during the tests.', 'Sinon, importer tidy.py déplacerait des fichiers pendant les tests.') },
    { t:'match', q:L('Which module for which job?', 'Quel module pour quel travail ?'), a:[['pathlib',L('Paths and folders','Chemins et dossiers')],['shutil',L('Move and copy files','Déplacer et copier des fichiers')],['json',L('Save data as text','Enregistrer des données en texte')],['argparse',L('Command line options','Options de ligne de commande')]] },
    { t:'fill', q:L('Import the module that moves files.', 'Importe le module qui déplace les fichiers.'), code:'§ shutil', a:['import'], x:['include','require','using'], w:L('`import module`.', '`import module`.') },
  ]},
  ]
},
{
  id: 'p-collections', name: L('Lists and dictionaries', 'Listes et dictionnaires'), sub: L('Collections and comprehensions', 'Collections et compréhensions'), boss: 'KeyError',
  taunt: L('There is no key called "Imags".', 'Il n\'y a pas de clé appelée "Imags".'),
  levels: [
  { name: L('Lists', 'Listes'), steps: [
    { t:'learn', h:L('A list keeps items in order', 'Une liste garde les éléments dans l\'ordre'), p:L('Square brackets, items separated by commas. Positions start at 0, and -1 is the last one.', 'Des crochets, des éléments séparés par des virgules. Les positions commencent à 0, et -1 est le dernier.'), code:'names = ["a.jpg", "b.pdf", "c.mp3"]\nnames[0]    # "a.jpg"\nnames[-1]   # "c.mp3"\nnames.append("d.txt")' },
    { t:'pick', q:L('`len(["a", "b", "c"])` is…', '`len(["a", "b", "c"])` vaut…'), o:['3','2','"c"','4'], w:L('len gives the number of items.', 'len donne le nombre d\'éléments.') },
    { t:'learn', h:L('Slices take a part', 'Les tranches prennent une partie'), p:L('`items[start:end]` copies a part of the list. The end is left out, like with range.', '`items[début:fin]` copie une partie de la liste. La fin est exclue, comme avec range.'), code:'n = [10, 20, 30, 40]\nn[1:3]   # [20, 30]\nn[:2]    # [10, 20]' },
    { t:'fill', q:L('Add a move to the list.', 'Ajoute un déplacement à la liste.'), code:'moves = []\nmoves.§((source, target))', a:['append'], x:['add','push','insert'], w:L('append puts it at the end.', 'append le met à la fin.') },
    { t:'pick', q:L('`sorted(["b", "c", "a"])` gives…', '`sorted(["b", "c", "a"])` donne…'), o:['["a", "b", "c"]','["c", "b", "a"]','"abc"','["b", "c", "a"]'], w:L('sorted returns a new sorted list.', 'sorted renvoie une nouvelle liste triée.') },
    { t:'bug', q:L('IndexError: list index out of range. Tap the line.', 'IndexError: list index out of range. Touche la ligne.'), code:['files = ["a.jpg", "b.pdf"]','print(files[0])','print(files[2])'], b:2, w:L('Only positions 0 and 1 exist.', 'Seules les positions 0 et 1 existent.') },
  ]},
  { name: L('Dictionaries', 'Dictionnaires'), steps: [
    { t:'learn', scene:'pydict', h:L('A dict links keys to values', 'Un dict relie des clés à des valeurs'), p:L('Look up a value by its key, like a word in a dictionary. Each key is unique.', 'Cherche une valeur par sa clé, comme un mot dans un dictionnaire. Chaque clé est unique.'), code:'counts = {"Images": 3, "Audio": 1}\ncounts["Images"]      # 3\ncounts["Video"] = 2   # new key' },
    { t:'pick', q:L('`counts["Docs"]` when Docs is not a key gives…', '`counts["Docs"]` quand Docs n\'est pas une clé donne…'), o:[L('A KeyError','Une KeyError'),'0','None','""'], w:L('Use `counts.get("Docs", 0)` to get 0 instead.', 'Utilise `counts.get("Docs", 0)` pour obtenir 0 à la place.') },
    { t:'fill', q:L('Count one more file in its category, even the first time.', 'Compte un fichier de plus dans sa catégorie, même la première fois.'), code:'counts[cat] = counts.§(cat, §) + 1', a:['get','0'], x:['find','1'], w:L('get returns 0 when the key is new.', 'get renvoie 0 quand la clé est nouvelle.') },
    { t:'learn', h:L('Go through keys and values', 'Parcours les clés et les valeurs'), p:L('`.items()` gives each key with its value. Unpack them in the for line.', '`.items()` donne chaque clé avec sa valeur. Déballe-les dans la ligne for.'), code:'for category, count in counts.items():\n    print(category, count)' },
    { t:'match', q:L('Match each dict operation.', 'Associe chaque opération de dict.'), a:[['d[k] = v',L('Set a value','Fixer une valeur')],['d.get(k, 0)',L('Read with a default','Lire avec un défaut')],['k in d',L('Is the key there?','La clé existe-t-elle ?')],['d.items()',L('Pairs of key and value','Paires clé-valeur')]] },
    { t:'pick', q:L('Lists of suffixes per category: which structure?', 'Des listes de suffixes par catégorie : quelle structure ?'), o:[L('A dict of lists','Un dict de listes'),L('One long string','Une longue chaîne'),L('A number','Un nombre'),L('Many variables','Plein de variables')], w:L('{"Images": [".jpg", ".png"], …}', '{"Images": [".jpg", ".png"], …}') },
  ]},
  { name: L('Tuples and comprehensions', 'Tuples et compréhensions'), steps: [
    { t:'learn', h:L('A tuple is a fixed little group', 'Un tuple est un petit groupe figé'), p:L('Round brackets. Handy to keep two values together, like a source and a target. You can unpack it.', 'Des parenthèses. Pratique pour garder deux valeurs ensemble, comme une source et une cible. Tu peux le déballer.'), code:'move = ("a.jpg", "Images/a.jpg")\nsource, target = move' },
    { t:'pick', q:L('Can you change an item of a tuple?', 'Peut-on changer un élément d\'un tuple ?'), o:[L('No, tuples cannot change','Non, les tuples ne changent pas'),L('Yes, like a list','Oui, comme une liste'),L('Only the first item','Seulement le premier'),L('Only numbers','Seulement des nombres')], w:L('Make a new tuple instead.', 'Crée plutôt un nouveau tuple.') },
    { t:'learn', h:L('Build a list in one line', 'Construis une liste en une ligne'), p:L('A comprehension reads: “the name of each path, for each path in the folder, if it is a file”.', 'Une compréhension se lit : « le nom de chaque chemin, pour chaque chemin du dossier, si c\'est un fichier ».'), code:'names = [p.name for p in folder.iterdir() if p.is_file()]' },
    { t:'pick', q:L('`[n * 2 for n in [1, 2, 3]]` gives…', '`[n * 2 for n in [1, 2, 3]]` donne…'), o:['[2, 4, 6]','[1, 2, 3, 1, 2, 3]','6','[2, 3, 4]'], w:L('Each item is doubled.', 'Chaque élément est doublé.') },
    { t:'fill', q:L('Keep only the big sizes.', 'Garde seulement les grandes tailles.'), code:'big = [s for s in sizes § s > 1000]', a:['if'], x:['where','when','and'], w:L('The if at the end filters.', 'Le if à la fin filtre.') },
    { t:'match', q:L('Which collection?', 'Quelle collection ?'), a:[['[ ]',L('List: ordered, can change','Liste : ordonnée, modifiable')],['( )',L('Tuple: fixed group','Tuple : groupe figé')],['{k: v}',L('Dict: lookup by key','Dict : recherche par clé')],['{a, b}',L('Set: unique items','Ensemble : éléments uniques')]] },
  ]},
  ]
},
{
  id: 'p-files', name: L('Files and errors', 'Fichiers et erreurs'), sub: L('pathlib, try/except and JSON', 'pathlib, try/except et JSON'), boss: 'FileNotFoundError',
  taunt: L('That file? Never heard of it.', 'Ce fichier ? Jamais entendu parler.'),
  levels: [
  { name: L('Paths', 'Les chemins'), steps: [
    { t:'learn', h:L('pathlib speaks every system', 'pathlib parle à tous les systèmes'), p:L('Join parts with `/`. Python writes the right separator for Mac or Windows.', 'Joins les morceaux avec `/`. Python écrit le bon séparateur pour Mac ou Windows.'), code:'folder = Path.home() / "Downloads"\npath = folder / "photo.jpg"\npath.suffix   # ".jpg"\npath.stem     # "photo"' },
    { t:'match', q:L('Match each Path attribute.', 'Associe chaque attribut de Path.'), a:[['.name','"photo.jpg"'],['.stem','"photo"'],['.suffix','".jpg"'],['.parent','Downloads/']] },
    { t:'fill', q:L('Create the folder, and do not complain if it exists.', 'Crée le dossier, sans se plaindre s\'il existe.'), code:'target.parent.mkdir(§=True)', a:['exist_ok'], x:['force','parents_ok'], w:L('Without it, the second file in Images would crash.', 'Sans ça, le deuxième fichier dans Images planterait.') },
    { t:'pick', q:L('Which call lists what is inside a folder?', 'Quel appel liste le contenu d\'un dossier ?'), o:['folder.iterdir()','folder.open()','folder.read()','folder.list'], w:L('iterdir gives each file and folder inside.', 'iterdir donne chaque fichier et dossier à l\'intérieur.') },
    { t:'learn', scene:'pymove', h:L('shutil.move moves a file', 'shutil.move déplace un fichier'), p:L('Give it where the file is and where it should go. It works across folders and disks.', 'Donne-lui où est le fichier et où il doit aller. Ça marche entre dossiers et disques.'), code:'shutil.move(folder / "a.jpg", folder / "Images" / "a.jpg")' },
    { t:'pick', q:L('Why check `path.exists()` before moving to a target?', 'Pourquoi vérifier `path.exists()` avant de déplacer vers une cible ?'), o:[L('Not to overwrite a file with the same name','Pour ne pas écraser un fichier du même nom'),L('Python requires it','Python l\'exige'),L('To make it faster','Pour aller plus vite'),L('To create the file','Pour créer le fichier')], w:L('Tidy picks a free name like photo (1).jpg.', 'Tidy choisit un nom libre comme photo (1).jpg.') },
  ]},
  { name: L('try and except', 'try et except'), steps: [
    { t:'learn', scene:'pyexcept', h:L('Catch errors instead of crashing', 'Attrape les erreurs au lieu de planter'), p:L('Put risky code in `try`. If an exception happens, Python jumps to the matching `except`.', 'Mets le code risqué dans `try`. Si une exception arrive, Python saute au `except` correspondant.'), code:'try:\n    shutil.move(source, target)\nexcept PermissionError:\n    print("No permission, skipped")' },
    { t:'match', q:L('What raises which error?', 'Qui lève quelle erreur ?'), a:[['int("abc")','ValueError'],['d["missing"]','KeyError'],['open("nope.txt")','FileNotFoundError'],['"a" + 1','TypeError']] },
    { t:'fill', q:L('Catch any file problem and show its message.', 'Attrape tout problème de fichier et affiche son message.'), code:'try:\n    shutil.move(source, target)\n§ OSError § error:\n    print(error)', a:['except','as'], x:['catch','in'], w:L('OSError covers missing files, permissions and full disks.', 'OSError couvre les fichiers absents, les permissions et les disques pleins.') },
    { t:'pick', q:L('Why not write a bare `except:` that catches everything?', 'Pourquoi ne pas écrire un `except:` nu qui attrape tout ?'), o:[L('It hides real bugs, even typos','Il cache les vrais bugs, même les fautes de frappe'),L('It does not work','Ça ne marche pas'),L('It is slower','C\'est plus lent'),L('Python forbids it','Python l\'interdit')], w:L('Catch the errors you expect and know how to handle.', 'Attrape les erreurs que tu attends et que tu sais gérer.') },
    { t:'order', q:L('Order the flow when a move fails.', 'Ordonne le déroulement quand un déplacement échoue.'), a:[L('shutil.move raises PermissionError','shutil.move lève PermissionError'),L('Python skips the rest of try','Python saute le reste du try'),L('except OSError catches it','except OSError l\'attrape'),L('The loop goes on to the next file','La boucle passe au fichier suivant')], w:L('One bad file does not stop the others.', 'Un mauvais fichier n\'arrête pas les autres.') },
    { t:'bug', q:L('One locked file stops everything. Which line should be inside a try?', 'Un fichier verrouillé arrête tout. Quelle ligne devrait être dans un try ?'), code:['for source, target in moves:','    shutil.move(source, target)','print("done")'], b:1, w:L('Wrap the move so the loop can continue.', 'Entoure le déplacement pour que la boucle continue.') },
  ]},
  { name: L('Saving data', 'Enregistrer des données'), steps: [
    { t:'learn', h:L('JSON saves lists and dicts as text', 'JSON enregistre listes et dicts en texte'), p:L('`json.dumps` turns Python data into text, `json.loads` turns it back.', '`json.dumps` transforme des données Python en texte, `json.loads` fait l\'inverse.'), code:'text = json.dumps([["a.jpg", "Images/a.jpg"]])\nmoves = json.loads(text)' },
    { t:'match', q:L('Match the call.', 'Associe l\'appel.'), a:[['json.dumps(x)',L('Data to text','Données vers texte')],['json.loads(t)',L('Text to data','Texte vers données')],['path.write_text(t)',L('Save text to a file','Enregistrer du texte')],['path.read_text()',L('Read a file as text','Lire un fichier en texte')]] },
    { t:'fill', q:L('Save the moves to the undo file.', 'Enregistre les déplacements dans le fichier d\'annulation.'), code:'undo_path.§(json.§(done))', a:['write_text','dumps'], x:['save','loads'], w:L('dumps makes the text, write_text saves it.', 'dumps crée le texte, write_text l\'enregistre.') },
    { t:'learn', scene:'pyundo', h:L('Undo by reversing the list', 'Annule en inversant la liste'), p:L('Read the saved moves and play them backwards: last move first.', 'Relis les déplacements enregistrés et rejoue-les à l\'envers : le dernier d\'abord.'), code:'for source, final in reversed(moves):\n    shutil.move(final, source)' },
    { t:'pick', q:L('Can JSON store a Path object directly?', 'JSON peut-il stocker un objet Path directement ?'), o:[L('No, convert it with str() first','Non, convertis-le d\'abord avec str()'),L('Yes, always','Oui, toujours'),L('Only on Windows','Seulement sous Windows'),L('Only in a dict','Seulement dans un dict')], w:L('JSON knows text, numbers, lists, dicts, true, false and null.', 'JSON connaît le texte, les nombres, les listes, les dicts, true, false et null.') },
    { t:'pick', q:L('Why is Tidy safe to try on a real folder?', 'Pourquoi Tidy est-il sûr à essayer sur un vrai dossier ?'), o:[L('Preview by default, free names, and undo','Aperçu par défaut, noms libres et annulation'),L('It copies everything to the cloud','Il copie tout dans le cloud'),L('It asks Windows first','Il demande d\'abord à Windows'),L('It only works on empty folders','Il ne marche que sur des dossiers vides')], w:L('Good tools make the dangerous step a deliberate choice.', 'Les bons outils font de l\'étape risquée un choix délibéré.') },
  ]},
  ]
},
],

cards: [
  [0, 'python3 tidy.py / py tidy.py', L('Runs a Python file on Mac / Windows.', 'Lance un fichier Python sur Mac / Windows.')],
  [0, 'print(a, b)', L('Shows values separated by a space.', 'Affiche des valeurs séparées par un espace.')],
  [0, 'if x:', L('A colon, then 4 spaces for the block.', 'Un deux-points, puis 4 espaces pour le bloc.')],
  [1, 'f"{size:.1f} KB"', L('Puts a value in text, with formatting.', 'Met une valeur dans le texte, avec un format.')],
  [1, '7 // 2, 7 % 2', L('Whole division and remainder.', 'Division entière et reste.')],
  [1, 'int("42"), str(42)', L('Text to number, number to text.', 'Texte vers nombre, nombre vers texte.')],
  [2, 'if / elif / else', L('Pick the first true branch.', 'Choisit la première branche vraie.')],
  [2, 'for x in items:', L('Goes through each item.', 'Parcourt chaque élément.')],
  [2, 'range(n)', L('0, 1, … up to n-1.', '0, 1, … jusqu\'à n-1.')],
  [3, 'def f(a, b=2):', L('A function with a default value.', 'Une fonction avec une valeur par défaut.')],
  [3, 'return a, b', L('Returns two values as a tuple.', 'Renvoie deux valeurs dans un tuple.')],
  [3, 'if __name__ == "__main__":', L('Runs only when the file is started directly.', 'S\'exécute seulement quand le fichier est lancé directement.')],
  [4, 'items.append(x)', L('Adds to the end of a list.', 'Ajoute à la fin d\'une liste.')],
  [4, 'd.get(k, 0)', L('Reads a key, with a default.', 'Lit une clé, avec un défaut.')],
  [4, '[x for x in xs if ...]', L('Builds a list in one line.', 'Construit une liste en une ligne.')],
  [5, 'Path.home() / "Downloads"', L('Builds a path that works everywhere.', 'Construit un chemin qui marche partout.')],
  [5, 'try: ... except OSError as e:', L('Handles file problems.', 'Gère les problèmes de fichiers.')],
  [5, 'json.dumps / json.loads', L('Data to text and back.', 'Des données vers du texte et retour.')],
],

words: [
  ['Script', ['A Python file you run, like tidy.py.', 'Un fichier Python que tu lances, comme tidy.py.']],
  ['REPL', ['The >>> prompt where you try one line at a time.', 'L\'invite >>> où tu essaies une ligne à la fois.']],
  ['Indentation', ['The spaces that show which lines belong to a block.', 'Les espaces qui montrent quelles lignes appartiennent à un bloc.']],
  ['Variable', ['A name that points to a value.', 'Un nom qui désigne une valeur.']],
  ['f-string', ['Text with {values} inside, written f"...".', 'Du texte avec des {valeurs} dedans, écrit f"...".']],
  ['Function', ['A named block of code, created with def.', 'Un bloc de code nommé, créé avec def.']],
  ['Module', ['A file of tools you import, like pathlib.', 'Un fichier d\'outils que tu importes, comme pathlib.']],
  ['List', ['Items in order, in square brackets.', 'Des éléments en ordre, entre crochets.']],
  ['Dictionary', ['Keys linked to values, in curly brackets.', 'Des clés liées à des valeurs, entre accolades.']],
  ['Exception', ['An error that stops the normal flow, unless caught.', 'Une erreur qui interrompt le cours normal, sauf si on l\'attrape.']],
  ['JSON', ['A text format for lists and dictionaries.', 'Un format texte pour les listes et les dictionnaires.']],
  ['pip', ['The tool that installs extra Python packages.', 'L\'outil qui installe des paquets Python supplémentaires.']],
],

course: [
{ id:'p-install', title:['Install Python and run your first script','Installer Python et lancer ton premier script'], goal:['Have Python on your computer and see your script talk.','Avoir Python sur ton ordinateur et voir ton script parler.'], play:[0,0], blocks:[
  ['p',['Your Downloads folder is probably a mess. In this course you build Tidy: it looks at a folder, sorts every file into Images, Documents, Audio and more, shows you the plan first, and can undo it all.','Ton dossier Téléchargements est sûrement en désordre. Dans ce cours, tu construis Tidy : il regarde un dossier, range chaque fichier dans Images, Documents, Audio et plus, te montre d\'abord le plan, et peut tout annuler.']],
  ['scene','pyrun'],
  ['h',['Check that Python is installed','Vérifie que Python est installé']],
  ['run',{mac:'python3 --version',win:'py --version',out:'Python 3.12.4'}],
  ['p',['Any version from 3.9 up is fine. If the command is not found, download Python from python.org. On Windows, tick “Add python.exe to PATH” in the installer, or run `winget install Python.Python.3.12`. Then open a new terminal.','Toute version à partir de 3.9 convient. Si la commande est introuvable, télécharge Python sur python.org. Sous Windows, coche « Add python.exe to PATH » dans l\'installateur, ou lance `winget install Python.Python.3.12`. Ouvre ensuite un nouveau terminal.']],
  ['h',['Write the script','Écris le script']],
  ['p',['Create a folder called `tidy` and, inside it, a file `tidy.py`. VS Code is a good free editor.','Crée un dossier `tidy` et, dedans, un fichier `tidy.py`. VS Code est un bon éditeur gratuit.']],
  ['code',{file:'tidy.py',code:'print("Hello, Tidy!")\nprint("I will sort your files.")',notes:[['print(',['Shows the text in the terminal. Each print starts a new line.','Affiche le texte dans le terminal. Chaque print commence une nouvelle ligne.']],['"Hello, Tidy!"',['Text goes between quotes. Double or single quotes both work.','Le texte va entre guillemets. Doubles ou simples, les deux marchent.']]]}],
  ['run',{mac:'python3 tidy.py',win:'py tidy.py',out:'Hello, Tidy!\nI will sort your files.'}],
  ['warn',['“can\'t open file \'tidy.py\'” means the terminal is in another folder. Use `cd` to go into the tidy folder first.','« can\'t open file \'tidy.py\' » veut dire que le terminal est dans un autre dossier. Utilise d\'abord `cd` pour aller dans le dossier tidy.']],
  ['ask',{q:['What is the difference with Java here?','Quelle est la différence avec Java ici ?'],o:[['No compiling step and no class needed','Pas d\'étape de compilation et pas de classe nécessaire'],['Python needs a main class','Python a besoin d\'une classe main'],['Python files end with .java','Les fichiers Python finissent par .java'],['There is none','Il n\'y en a aucune']],w:['Python reads and runs your file directly, line by line.','Python lit et exécute ton fichier directement, ligne par ligne.']}],
]},
{ id:'p-values', title:['Values and f-strings','Valeurs et f-strings'], goal:['Store a file name and size, and show the size in kilobytes.','Stocker un nom et une taille de fichier, et afficher la taille en kilo-octets.'], play:[1,2], blocks:[
  ['p',['A variable is a name that points to a value. Python works out the type by itself: text, whole number, decimal, true or false.','Une variable est un nom qui désigne une valeur. Python devine le type tout seul : texte, entier, décimal, vrai ou faux.']],
  ['scene','pyvars'],
  ['code',{file:'tidy.py',code:'name = "holiday.jpg"\nsize = 2_345_678\nhidden = name.startswith(".")\n\nsize_kb = size / 1024\nsize_mb = size / 1024 / 1024\n\nprint(f"{name} is {size_kb:.0f} KB, or {size_mb:.1f} MB")\nprint(f"Hidden: {hidden}")',notes:[['name = "holiday.jpg"',['A text value, called str.','Une valeur texte, appelée str.']],['2_345_678',['Underscores make big numbers easy to read. Python ignores them.','Les tirets bas rendent les grands nombres lisibles. Python les ignore.']],['name.startswith(".")',['A method of text. It gives True or False, a bool.','Une méthode du texte. Elle donne True ou False, un bool.']],['size / 1024',['/ always gives a decimal number, a float.','/ donne toujours un nombre décimal, un float.']],['f"{name} is',['An f-string: each {…} is replaced by its value.','Une f-string : chaque {…} est remplacé par sa valeur.']],['{size_kb:.0f}',['After the colon, .0f means no decimals and .1f means one decimal.','Après les deux-points, .0f veut dire sans décimale et .1f une décimale.']]]}],
  ['run',{mac:'python3 tidy.py',win:'py tidy.py',out:'holiday.jpg is 2291 KB, or 2.2 MB\nHidden: False'}],
  ['h',['Try it yourself','À toi d\'essayer']],
  ['p',['Change the name to `.DS_Store` and run again: Hidden becomes True. That is how Tidy will skip system files.','Change le nom en `.DS_Store` et relance : Hidden devient True. C\'est ainsi que Tidy ignorera les fichiers système.']],
  ['ask',{q:['What does `f"{3.14159:.2f}"` show?','Qu\'affiche `f"{3.14159:.2f}"` ?'],o:[['3.14','3.14'],['3.14159','3.14159'],['3','3'],['{3.14159:.2f}','{3.14159:.2f}']],w:['.2f keeps two digits after the point.','.2f garde deux chiffres après la virgule.']}],
]},
{ id:'p-loop', title:['Look inside a folder','Regarder dans un dossier'], goal:['List every file in your Downloads folder with a loop.','Lister chaque fichier de ton dossier Téléchargements avec une boucle.'], play:[2,1], blocks:[
  ['p',['`pathlib` gives you paths that work on Mac and Windows. `iterdir()` lists what is inside a folder, and a `for` loop goes through each item.','`pathlib` te donne des chemins qui marchent sur Mac et Windows. `iterdir()` liste le contenu d\'un dossier, et une boucle `for` parcourt chaque élément.']],
  ['scene','pyloop'],
  ['code',{file:'tidy.py',code:V3,notes:[['from pathlib import Path',['Bring in the Path tool from the pathlib module, which comes with Python.','Importe l\'outil Path du module pathlib, fourni avec Python.']],['Path.home() / "Downloads"',['Your home folder, then Downloads. The / joins parts with the right separator for your system.','Ton dossier personnel, puis Downloads. Le / joint les morceaux avec le bon séparateur.']],['for path in folder.iterdir():',['For each thing inside the folder. The colon opens a block.','Pour chaque élément du dossier. Le deux-points ouvre un bloc.']],['if path.is_file():',['Skip folders, keep files. Four more spaces: a block inside the loop.','Ignore les dossiers, garde les fichiers. Quatre espaces de plus : un bloc dans la boucle.']],['path.suffix',['The end of the name, like .jpg.','La fin du nom, comme .jpg.']],['count = count + 1',['One more file. You can also write count += 1.','Un fichier de plus. Tu peux aussi écrire count += 1.']],['print(f"{count} files',['Back on the left: this runs once, after the loop.','Revenu à gauche : ceci s\'exécute une fois, après la boucle.']]]}],
  ['run',{mac:'python3 tidy.py',win:'py tidy.py',out:'holiday.jpg .jpg\ninvoice.pdf .pdf\nsong.mp3 .mp3\n3 files in /Users/you/Downloads'}],
  ['warn',['On a Mac, “Operation not permitted” means Terminal may not read Downloads yet. Allow it in System Settings, Privacy and Security, Files and Folders, or test with another folder.','Sur Mac, « Operation not permitted » veut dire que Terminal ne peut pas encore lire Téléchargements. Autorise-le dans Réglages Système, Confidentialité et sécurité, Fichiers et dossiers, ou teste avec un autre dossier.']],
  ['ask',{q:['What happens if you indent `print(f"{count} files…")` to be inside the loop?','Que se passe-t-il si tu décales `print(f"{count} files…")` dans la boucle ?'],o:[['It prints after every item','Il s\'affiche après chaque élément'],['Nothing changes','Rien ne change'],['It does not run','Il ne s\'exécute pas'],['Python refuses the file','Python refuse le fichier']],w:['In Python, indentation decides what belongs to the loop.','En Python, l\'indentation décide de ce qui appartient à la boucle.']}],
]},
{ id:'p-functions', title:['Functions: name each job','Fonctions : nommer chaque travail'], goal:['Write category_for and human_size, two small functions Tidy needs.','Écrire category_for et human_size, deux petites fonctions dont Tidy a besoin.'], play:[3,0], blocks:[
  ['p',['A function is a named piece of code: give it values, it gives one back. Small functions with clear names make the program read like a story.','Une fonction est un morceau de code nommé : donne-lui des valeurs, elle en renvoie une. De petites fonctions bien nommées rendent le programme lisible comme une histoire.']],
  ['scene','pyfunc'],
  ['code',{file:'tidy.py',code:V4,notes:[['def category_for(path):',['def creates a function. path is its parameter.','def crée une fonction. path est son paramètre.']],['.lower()',['So .JPG and .jpg are treated the same.','Pour que .JPG et .jpg soient traités pareil.']],['if suffix in [',['in checks if the value is in the list.','in vérifie si la valeur est dans la liste.']],['return "Images"',['Sends the answer back and leaves the function.','Renvoie la réponse et quitte la fonction.']],['elif',['else if, written the Python way.','sinon si, écrit à la manière de Python.']],['for unit in ["B", "KB", "MB", "GB"]:',['Try each unit until the number is small enough.','Essaie chaque unité jusqu\'à ce que le nombre soit assez petit.']],['size = size / 1024',['Not small enough yet: divide and try the next unit.','Pas encore assez petit : divise et essaie l\'unité suivante.']],['{path.name:40}',[':40 pads the name to 40 characters, so the columns line up.',':40 complète le nom à 40 caractères, pour aligner les colonnes.']],['path.stat().st_size',['The size of the file in bytes.','La taille du fichier en octets.']]]}],
  ['run',{mac:'python3 tidy.py',win:'py tidy.py',out:'holiday.jpg                              Images     2 MB\ninvoice.pdf                              Documents  148 KB\nsong.mp3                                 Other      5 MB'}],
  ['ask',{q:['`human_size(500)` returns what?','Que renvoie `human_size(500)` ?'],o:[['"500 B"','"500 B"'],['"0 KB"','"0 KB"'],['500','500'],['"0.5 KB"','"0.5 KB"']],w:['500 is already under 1024, so the first unit is used.','500 est déjà sous 1024, donc la première unité est utilisée.']}],
]},
{ id:'p-dicts', title:['Dictionaries: all the categories','Dictionnaires : toutes les catégories'], goal:['Replace the long if/elif with a dictionary, and count files per category.','Remplacer le long if/elif par un dictionnaire, et compter les fichiers par catégorie.'], play:[4,1], blocks:[
  ['p',['Adding a category to the if/elif chain means writing more code. A dictionary keeps the data in one place: each category points to its list of suffixes.','Ajouter une catégorie au if/elif demande d\'écrire plus de code. Un dictionnaire garde les données au même endroit : chaque catégorie pointe vers sa liste de suffixes.']],
  ['scene','pydict'],
  ['code',{file:'tidy.py',code:V5,notes:[['CATEGORIES = {',['Capital letters say: this value does not change while the program runs.','Les majuscules disent : cette valeur ne change pas pendant l\'exécution.']],['"Images": [".jpg"',['A key, a colon, then its value: here a list.','Une clé, deux-points, puis sa valeur : ici une liste.']],['for category, suffixes in CATEGORIES.items():',['Go through each key with its value.','Parcours chaque clé avec sa valeur.']],['return "Other"',['Reached only when no category matched.','Atteint seulement quand aucune catégorie ne correspond.']],['counts = {}',['An empty dictionary, filled as we go.','Un dictionnaire vide, rempli au fur et à mesure.']],['counts.get(category, 0) + 1',['Read the current count, or 0 the first time, then add one.','Lis le compte actuel, ou 0 la première fois, puis ajoute un.']],['sorted(counts.items())',['Pairs in alphabetical order of category.','Les paires triées par ordre alphabétique de catégorie.']]]}],
  ['run',{mac:'python3 tidy.py',win:'py tidy.py',out:'Audio        4 file(s)\nDocuments    12 file(s)\nImages       27 file(s)\nOther        3 file(s)'}],
  ['h',['Try it yourself','À toi d\'essayer']],
  ['p',['Add a category `"Fonts": [".ttf", ".otf"]`. You only touch the dictionary, not the function.','Ajoute une catégorie `"Fonts": [".ttf", ".otf"]`. Tu ne touches que le dictionnaire, pas la fonction.']],
  ['ask',{q:['What does `counts["Video"]` do if no video was found?','Que fait `counts["Video"]` si aucune vidéo n\'a été trouvée ?'],o:[['Raises a KeyError','Lève une KeyError'],['Returns 0','Renvoie 0'],['Returns None','Renvoie None'],['Creates the key','Crée la clé']],w:['That is why we use counts.get(category, 0).','C\'est pour ça qu\'on utilise counts.get(category, 0).']}],
]},
{ id:'p-plan', title:['Plan first, act later','Planifier d\'abord, agir ensuite'], goal:['Build the list of moves and show a preview, without touching any file.','Construire la liste des déplacements et montrer un aperçu, sans toucher aucun fichier.'], play:[4,2], blocks:[
  ['p',['Good tools that change files show what they will do first. We split the work in two functions: `plan` decides, `show` explains. Nothing moves yet.','Les bons outils qui modifient des fichiers montrent d\'abord ce qu\'ils vont faire. On partage le travail en deux fonctions : `plan` décide, `show` explique. Rien ne bouge encore.']],
  ['scene','pyplan'],
  ['code',{file:'tidy.py',code:V6,notes:[['def plan(folder):',['Returns a list of moves. It only reads the folder.','Renvoie une liste de déplacements. Elle ne fait que lire le dossier.']],['sorted(folder.iterdir())',['Alphabetical order, so the preview is easy to read.','L\'ordre alphabétique, pour un aperçu facile à lire.']],['not path.name.startswith(".")',['Skip hidden files such as .DS_Store.','Ignore les fichiers cachés comme .DS_Store.']],['folder / category_for(path) / path.name',['Where the file will go, for example Downloads/Images/holiday.jpg.','Où ira le fichier, par exemple Downloads/Images/holiday.jpg.']],['moves.append((path, target))',['A tuple of two paths: from, to. Note the double brackets.','Un tuple de deux chemins : depuis, vers. Note les doubles parenthèses.']],['for source, target in moves:',['Unpack each tuple into two names.','Déballe chaque tuple en deux noms.']],['target.parent.name',['The folder part of the target, like Images.','La partie dossier de la cible, comme Images.']]]}],
  ['run',{mac:'python3 tidy.py',win:'py tidy.py',out:'holiday.jpg                              -> Images/  (2 MB)\ninvoice.pdf                              -> Documents/  (148 KB)\nsong.mp3                                 -> Audio/  (5 MB)\n\nAudio        1 file(s)\nDocuments    1 file(s)\nImages       1 file(s)\n3 file(s), 7 MB in total'}],
  ['ask',{q:['Why keep plan and show separate?','Pourquoi garder plan et show séparés ?'],o:[['Each does one job, and plan can be tested alone','Chacune fait un travail, et plan peut être testée seule'],['Python forbids long functions','Python interdit les longues fonctions'],['It is faster','C\'est plus rapide'],['show needs its own file','show a besoin de son propre fichier']],w:['Small functions are easier to read, change and test.','Les petites fonctions sont plus faciles à lire, modifier et tester.']}],
]},
{ id:'p-move', title:['Move the files, safely','Déplacer les fichiers, sans risque'], goal:['Really move files, never overwrite one, and ask before doing it.','Vraiment déplacer les fichiers, n\'en écraser aucun, et demander avant.'], play:[5,0], blocks:[
  ['p',['`shutil.move` moves a file. Two dangers: the target folder may not exist, and a file with the same name may already be there. We handle both.','`shutil.move` déplace un fichier. Deux dangers : le dossier cible peut ne pas exister, et un fichier du même nom peut déjà y être. On gère les deux.']],
  ['warn',['Test on a copy first. Make a folder called `tidy-test` in your home folder, copy a few files into it, and point Tidy there until you trust it.','Teste d\'abord sur une copie. Crée un dossier `tidy-test` dans ton dossier personnel, copies-y quelques fichiers, et utilise Tidy dessus jusqu\'à lui faire confiance.']],
  ['scene','pymove'],
  ['code',{file:'tidy.py',code:V7,notes:[['import shutil',['The module that moves and copies files.','Le module qui déplace et copie des fichiers.']],['def free_name(target):',['Finds a name that is not taken yet.','Trouve un nom encore libre.']],['"""photo.jpg',['A docstring: the first string in a function explains what it does.','Une docstring : la première chaîne d\'une fonction explique ce qu\'elle fait.']],['while candidate.exists():',['Keep trying photo (1).jpg, photo (2).jpg… until one is free.','Essaie photo (1).jpg, photo (2).jpg… jusqu\'à en trouver un libre.']],['target.with_name(',['Same folder, new file name.','Même dossier, nouveau nom de fichier.']],['mkdir(exist_ok=True)',['Create Images if needed, and do not complain if it is already there.','Crée Images si besoin, sans se plaindre s\'il existe déjà.']],['shutil.move(source, free_name(target))',['Move to a free name, so nothing is ever overwritten.','Déplace vers un nom libre, donc rien n\'est jamais écrasé.']],['input("Move these files? (y/n) ")',['Ask before the dangerous step. Only y moves anything.','Demande avant l\'étape risquée. Seul y déplace quelque chose.']]]}],
  ['p',['Change the folder line to `Path.home() / "tidy-test"`, run, look at the preview, then type y.','Change la ligne du dossier en `Path.home() / "tidy-test"`, lance, regarde l\'aperçu, puis tape y.']],
  ['run',{mac:'python3 tidy.py',win:'py tidy.py',out:'…\n3 file(s), 7 MB in total\nMove these files? (y/n) y\nMoved 3 file(s).'}],
  ['ask',{q:['Images/holiday.jpg already exists. Where does the new holiday.jpg go?','Images/holiday.jpg existe déjà. Où va le nouveau holiday.jpg ?'],o:[['Images/holiday (1).jpg','Images/holiday (1).jpg'],['It replaces the old one','Il remplace l\'ancien'],['It stays in Downloads','Il reste dans Téléchargements'],['Tidy crashes','Tidy plante']],w:['free_name finds the first number that is not taken.','free_name trouve le premier numéro libre.']}],
]},
{ id:'p-args', title:['Command-line options','Les options de ligne de commande'], goal:['Choose the folder when you run Tidy, and only move with --apply.','Choisir le dossier au lancement de Tidy, et ne déplacer qu\'avec --apply.'], play:[3,2], blocks:[
  ['p',['Editing the code to change the folder is not practical. `argparse` reads words after the command, checks them, and even writes a `--help` page for you.','Modifier le code pour changer de dossier n\'est pas pratique. `argparse` lit les mots après la commande, les vérifie, et écrit même une page `--help` pour toi.']],
  ['scene','pyargs'],
  ['code',{file:'tidy.py',code:V8,notes:[['import argparse',['The module for command-line options.','Le module des options de ligne de commande.']],['def main():',['The start of the program, in one function.','Le début du programme, dans une fonction.']],['parser.add_argument("folder"',['A required value: the folder to tidy.','Une valeur obligatoire : le dossier à ranger.']],['action="store_true"',['A switch: present means True, absent means False.','Un interrupteur : présent veut dire True, absent veut dire False.']],['args = parser.parse_args()',['Reads and checks the words typed after tidy.py.','Lit et vérifie les mots tapés après tidy.py.']],['.expanduser()',['Turns ~ into your home folder.','Transforme ~ en ton dossier personnel.']],['if not moves:',['An empty list counts as false.','Une liste vide compte comme fausse.']],['if __name__ == "__main__":',['Run main only when the file is started directly. Tests will import the functions without moving anything.','Lance main seulement quand le fichier est démarré directement. Les tests importeront les fonctions sans rien déplacer.']]]}],
  ['run',RUNA('~/tidy-test','…\nThis was a preview. Add --apply to move the files.')],
  ['run',RUNA('~/tidy-test --apply','…\nMoved 3 file(s).')],
  ['p',['Try `--help` too: argparse wrote that page from your help texts.','Essaie aussi `--help` : argparse a écrit cette page à partir de tes textes d\'aide.']],
  ['ask',{q:['You run `tidy.py ~/Downloads` with no option. What happens?','Tu lances `tidy.py ~/Downloads` sans option. Que se passe-t-il ?'],o:[['Only a preview','Seulement un aperçu'],['Files are moved','Les fichiers sont déplacés'],['An error','Une erreur'],['It asks y/n','Il demande y/n']],w:['Safe by default: moving takes a deliberate --apply.','Sûr par défaut : déplacer demande un --apply délibéré.']}],
]},
{ id:'p-errors', title:['Handle errors','Gérer les erreurs'], goal:['Skip a file that cannot be moved, and refuse a folder that does not exist.','Ignorer un fichier impossible à déplacer, et refuser un dossier inexistant.'], play:[5,1], blocks:[
  ['p',['A file can be open in another app, locked, or on a full disk. Without care, the first problem stops everything halfway. With `try`/`except`, Tidy skips that file, says why, and goes on.','Un fichier peut être ouvert dans une autre application, verrouillé, ou sur un disque plein. Sans précaution, le premier problème arrête tout à mi-chemin. Avec `try`/`except`, Tidy ignore ce fichier, dit pourquoi et continue.']],
  ['scene','pyexcept'],
  ['code',{file:'tidy.py',code:V9,notes:[['try:',['Run the risky lines. If one raises an exception, jump to except.','Exécute les lignes risquées. Si l\'une lève une exception, saute au except.']],['moved = moved + 1',['Only counted when the move really worked.','Compté seulement si le déplacement a vraiment marché.']],['except OSError as error:',['OSError covers file problems: permission, missing file, full disk. as error gives you the details.','OSError couvre les problèmes de fichiers : permission, fichier absent, disque plein. as error te donne les détails.']],['print(f"Skipped',['Explain, then the loop goes on with the next file.','Explique, puis la boucle passe au fichier suivant.']],['if not folder.is_dir():',['Check the input before doing anything.','Vérifie l\'entrée avant de faire quoi que ce soit.']],['parser.error(',['Prints a clear message with the usage line, and stops.','Affiche un message clair avec la ligne d\'usage, et s\'arrête.']]]}],
  ['run',RUNA('~/no-such-folder','tidy.py: error: /Users/you/no-such-folder is not a folder')],
  ['ask',{q:['Two files out of ten are locked. How many does Tidy move?','Deux fichiers sur dix sont verrouillés. Combien Tidy en déplace-t-il ?'],o:[['8, and it explains the 2 it skipped','8, et il explique les 2 ignorés'],['0, it stops at the first one','0, il s\'arrête au premier'],['10','10'],['It crashes after 2','Il plante après 2']],w:['The try is inside the loop, so each file gets its own chance.','Le try est dans la boucle, donc chaque fichier a sa chance.']}],
]},
{ id:'p-undo', title:['Undo with JSON','Annuler avec JSON'], goal:['Remember every move in a file, and put everything back with --undo.','Retenir chaque déplacement dans un fichier, et tout remettre avec --undo.'], play:[5,2], blocks:[
  ['p',['After a tidy, Tidy writes the list of moves to `.tidy-undo.json` in the folder. `--undo` reads it and plays the moves backwards. JSON is a text format that Python lists and dictionaries map onto directly.','Après un rangement, Tidy écrit la liste des déplacements dans `.tidy-undo.json` dans le dossier. `--undo` la relit et rejoue les déplacements à l\'envers. JSON est un format texte qui correspond directement aux listes et dictionnaires Python.']],
  ['scene','pyundo'],
  ['code',{file:'tidy.py',code:V10,notes:[['import json',['Turns Python lists and dicts into text, and back.','Transforme listes et dicts Python en texte, et retour.']],['UNDO_FILE = ".tidy-undo.json"',['Starts with a dot, so plan skips it and it stays hidden.','Commence par un point, donc plan l\'ignore et il reste caché.']],['done.append([str(source), str(final)])',['JSON cannot store Path objects, so we save the paths as text.','JSON ne sait pas stocker des Path, donc on enregistre les chemins en texte.']],['json.dumps(done, indent=2)',['The list as nicely indented text.','La liste en texte joliment indenté.']],['json.loads(undo_path.read_text())',['Read the file and turn the text back into a list.','Lis le fichier et retransforme le texte en liste.']],['reversed(moves)',['Last move first, like rewinding.','Le dernier déplacement d\'abord, comme un retour en arrière.']],['undo_path.unlink()',['Delete the undo file: there is nothing left to undo.','Supprime le fichier d\'annulation : il n\'y a plus rien à annuler.']],['parser.add_argument("--undo"',['A second switch.','Un deuxième interrupteur.']]]}],
  ['run',RUNA('~/tidy-test --undo','Put back 3 file(s).')],
  ['p',['Your tool is complete. Open `.tidy-undo.json` after a tidy to see what Tidy remembered. On a Mac, hidden files show with Cmd+Shift+dot in Finder.','Ton outil est complet. Ouvre `.tidy-undo.json` après un rangement pour voir ce que Tidy a retenu. Sur Mac, les fichiers cachés s\'affichent avec Cmd+Maj+point dans le Finder.']],
  ['ask',{q:['Why play the moves backwards for undo?','Pourquoi rejouer les déplacements à l\'envers pour annuler ?'],o:[['Later moves can depend on earlier ones, like free names','Les derniers déplacements peuvent dépendre des premiers, comme les noms libres'],['JSON reads backwards','JSON se lit à l\'envers'],['It is faster','C\'est plus rapide'],['There is no reason','Il n\'y a aucune raison']],w:['Undoing in reverse order restores each step exactly.','Annuler dans l\'ordre inverse restaure chaque étape exactement.']}],
]},
{ id:'p-test', title:['Test it, and what comes next','Le tester, et la suite'], goal:['Check the important functions with pytest, without touching your real files.','Vérifier les fonctions importantes avec pytest, sans toucher tes vrais fichiers.'], play:null, blocks:[
  ['p',['A test calls your functions and checks the answers. `pytest` is the most used test tool in Python. Install it once with pip, Python\'s package installer.','Un test appelle tes fonctions et vérifie les réponses. `pytest` est l\'outil de test le plus utilisé en Python. Installe-le une fois avec pip, l\'installateur de paquets Python.']],
  ['run',{mac:'python3 -m pip install pytest',win:'py -m pip install pytest',out:'Successfully installed pytest-8.3.4'}],
  ['scene','pytest'],
  ['code',{file:'test_tidy.py',code:TEST,notes:[['from tidy import',['Import the functions. Thanks to the __name__ check, nothing moves.','Importe les fonctions. Grâce au test de __name__, rien ne bouge.']],['def test_category_for():',['pytest runs every function whose name starts with test_.','pytest exécute chaque fonction dont le nom commence par test_.']],['assert category_for(Path("photo.JPG")) == "Images"',['assert means: this must be true, or the test fails.','assert veut dire : ceci doit être vrai, sinon le test échoue.']],['(tmp_path)',['pytest gives each test a fresh empty folder that it deletes afterwards.','pytest donne à chaque test un dossier vide tout neuf, supprimé ensuite.']],['(tmp_path / "old").mkdir()',['A subfolder, to check that plan ignores folders.','Un sous-dossier, pour vérifier que plan ignore les dossiers.']]]}],
  ['run',{mac:'python3 -m pytest',win:'py -m pytest',out:'test_tidy.py ....                     [100%]\n4 passed in 0.03s'}],
  ['h',['Make it yours','Approprie-toi le projet']],
  ['list',[['Easy: add a Fonts or an Ebooks category.','Facile : ajoute une catégorie Fonts ou Ebooks.'],['Medium: an `--older-than 30` option that only moves files not changed for 30 days. Hint: path.stat().st_mtime.','Moyen : une option `--older-than 30` qui ne déplace que les fichiers non modifiés depuis 30 jours. Indice : path.stat().st_mtime.'],['Harder: read the categories from a `tidy.json` file, so users can change them without code.','Plus dur : lis les catégories depuis un fichier `tidy.json`, pour les changer sans code.']]],
  ['p',['Next: Python is used for web APIs (FastAPI, Django), data (pandas) and automation. You now know the basics they all build on.','Ensuite : Python sert aux API web (FastAPI, Django), aux données (pandas) et à l\'automatisation. Tu connais maintenant les bases sur lesquelles ils reposent tous.']],
  ['ask',{q:['What does `tmp_path` give a test?','Que donne `tmp_path` à un test ?'],o:[['A fresh temporary folder','Un dossier temporaire tout neuf'],['Your Downloads folder','Ton dossier Téléchargements'],['The path of tidy.py','Le chemin de tidy.py'],['A random file','Un fichier au hasard']],w:['Tests should never depend on, or change, your real files.','Les tests ne doivent jamais dépendre de tes vrais fichiers, ni les modifier.']}],
]},
],
});
}
