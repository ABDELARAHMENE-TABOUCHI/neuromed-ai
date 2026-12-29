const dictionary = new Map(
  `Expected a valid PNG or JPEG.|Choisissez une image PNG ou JPEG valide.
Image too large. Crop to one handwritten line.|Image trop grande. Recadrez-la sur une seule ligne manuscrite.
Crop to a single handwritten line. Check spelling and punctuation before analysis.|Recadrez l’image sur une ligne manuscrite. Vérifiez l’orthographe et la ponctuation avant l’analyse.
Overview|Accueil
Analysis Studio|Studio d’analyse
Entity Explorer|Entités
Analytics|Analyses
Inventory|Inventaire
Biomedical NLP|TAL biomédical
Research Edition|Édition recherche
Biomedical text.|Textes médicaux.
Decoded.|Décodés.
Identify chemicals and diseases in scientific abstracts. Compare predictions across three models.|Repérez les substances et les maladies dans les résumés scientifiques. Comparez les prédictions de trois modèles.
Start analysis|Lancer l’analyse
Start analysis →|Lancer l’analyse →
Try example|Voir un exemple
Guided tour|Visite guidée
Switch language|Changer de langue
Commands (Ctrl + K)|Commandes (Ctrl + K)
OCR preview|Aperçu du document
Entity co-occurrence map. Select entities from the adjacent list for details.|Carte des cooccurrences. Sélectionnez un terme dans la liste pour les détails.
Reference metrics, scale zero to one. Exact percentages in table.|Mesures de référence de zéro à un. Les pourcentages exacts figurent dans le tableau.
The server does not support detailed predictions. Update the local API.|Le serveur ne fournit pas les détails des prédictions. Mettez à jour l’API locale.
Loading…|Chargement…
recognizing text|reconnaissance du texte
Switch theme|Changer de thème
Rotate|Rotation
Reset view|Réinitialiser la vue
Switch molecule|Changer de molécule
Aspirin|Aspirine
Phenol|Phénol
Benzene|Benzène
Wireframe|Fil de fer
Glass|Verre
Entity preview|Aperçu des entités
Chemical|Substance
Disease|Maladie
Chemicals|Substances
Diseases|Maladies
Recorded example · Three models|Exemple enregistré · Trois modèles
Next example →|Exemple suivant →
BC5CDR / Notebook reports|BC5CDR / Rapports des notebooks
Test results|Résultats de test
Compare metrics ↗|Comparer les scores ↗
Model architecture|Architecture des modèles
Inside the pipeline|Étapes du traitement
Play sequence →|Animer le parcours →
Tokenization|Segmentation
Embedding|Plongement
Entities|Entités
Classifier|Classifieur
Split the text into words and punctuation.|Découper le texte en mots et signes de ponctuation.
Split the text into subwords using the model tokenizer.|Découper le texte en sous-mots avec le segmenteur du modèle.
Turn token IDs into learned vectors.|Associer chaque identifiant à un vecteur appris.
Use attention to mix information from different positions.|Combiner des informations de différentes positions grâce à l’attention.
Read the sequence in both directions to capture context.|Lire la séquence dans les deux sens pour intégrer le contexte.
Select a BIO label for each subword.|Choisir une étiquette BIO par sous-mot.
Decode the highest scoring sequence of BIO labels.|Décoder la séquence d’étiquettes BIO de score maximal.
Combine adjacent labels into chemical and disease mentions.|Combiner les étiquettes pour retrouver les substances et les maladies.
Conceptual view of each architecture. This diagram does not display model activations.|Schéma de principe de chaque architecture, sans affichage des activations internes.
Precision|Précision
Recall|Rappel
Chemical F1|F1 substances
Disease F1|F1 maladies
Research only · Model predictions are not a diagnosis.|Recherche uniquement · Les prédictions ne constituent pas un diagnostic.
Presentation|Présentation
Presentation mode|Mode présentation
Exit|Quitter
01 / Input|01 / Saisie
History|Historique
Library|Exemples
Focus|Concentration
Exit focus|Quitter
Source document|Document source
Paste an English abstract or choose an example…|Collez un résumé en anglais ou choisissez un exemple…
Analyze all models|Analyser avec les trois modèles
Clear|Effacer
Ctrl + Enter|Ctrl + Entrée
Import file|Importer un fichier
Printed · Browser OCR|Imprimé · OCR navigateur
Handwriting · Server OCR|Manuscrit · OCR serveur
Drop TXT, PNG or JPG here · up to 8 MB|Déposez un TXT, PNG ou JPG · 8 Mo max.
Use public or synthetic text only. The server receives your analysis text and handwritten images. Printed OCR runs in the browser.|Utilisez des textes publics ou fictifs. Le serveur traite le texte et les images manuscrites. La reconnaissance des imprimés se fait dans le navigateur.
Sample library|Bibliothèque d’exemples
01 / Anti-inflammatory agents|01 / Anti-inflammatoires
02 / Adverse events|02 / Effets indésirables
03 / Chronic disease|03 / Maladie chronique
04 / Combination study|04 / Étude d’association
Input limits|Limites de saisie
BiLSTM-CRF reads 256 tokens. BERT models read 512 including special tokens. Longer inputs can yield incomplete comparisons.|BiLSTM-CRF lit 256 jetons. Les modèles BERT en lisent 512, jetons spéciaux compris. Au-delà, la comparaison peut être incomplète.
View last analysis →|Dernière analyse →
Ready|Prêt
Ready to analyze.|Prêt pour l’analyse.
Running the three models…|Analyse avec les trois modèles…
Last analysis complete.|Dernière analyse terminée.
Enter text or select a sample first.|Saisissez un texte ou choisissez un exemple.
Document and predictions cleared.|Document et prédictions effacés.
Importing file…|Importation…
Imported. Review the text before analysis.|Import terminé. Vérifiez le texte avant l’analyse.
Choose a file up to 8 MB.|Choisissez un fichier de 8 Mo maximum.
Choose TXT, JPG or PNG.|Choisissez un TXT, JPG ou PNG.
No text detected. Try a clearer image.|Aucun texte détecté. Essayez une image plus nette.
Import a shorter document (24,000 characters maximum).|Importez un texte plus court (24 000 caractères maximum).
Browser OCR requires an internet connection.|La reconnaissance des imprimés nécessite Internet.
Handwriting recognition requires FastAPI.|La reconnaissance manuscrite nécessite FastAPI.
Handwriting OCR unavailable. Check the TrOCR service.|Reconnaissance manuscrite indisponible. Vérifiez le service TrOCR.
AI Playground|Expérimentation
Compare|Comparer
Batch|Par lot
Analyze after typing|Analyser après la saisie
Only use synthetic or public English text. Auto mode sends your changes to the inference server after a pause.|Utilisez un texte anglais public ou fictif. En mode automatique, les modifications sont envoyées au serveur après une pause.
Run experiment|Lancer l’expérience
Copy from editor|Copier depuis l’éditeur
Edited|Modifié
Processing…|Traitement…
Complete|Terminé
Last experiment|Dernière expérience
Inspect results →|Explorer les résultats →
Document comparison|Comparaison de documents
Compare two English texts using exact mention text and type, ignoring case. Each text is sent to the server.|Comparez les mentions et leurs types dans deux textes anglais, sans distinction de casse. Les deux textes sont envoyés au serveur.
Compare documents|Comparer les documents
Both documents are required.|Les deux documents sont requis.
Inspect A|Explorer A
Inspect B|Explorer B
Only A|A uniquement
Only B|B uniquement
Shared|En commun
Batch analysis|Analyse par lot
Queue up to 12 public or synthetic texts. Each document is submitted separately. Stopping lets the current request finish.|Ajoutez jusqu’à 12 textes publics ou fictifs. Les documents sont envoyés un par un. L’arrêt prend effet après la requête en cours.
Paste one English document…|Collez un texte anglais…
Add text|Ajouter le texte
Import TXT files|Importer des TXT
Add examples|Ajouter les exemples
Queue|File d’attente
Queued|En attente
Stop|Arrêter
Stopping…|Arrêt en cours…
Start batch|Lancer le lot
Inspect|Explorer
Remove|Retirer
No documents queued.|Aucun document en attente.
Add a document first.|Ajoutez un document.
Run the queue first.|Lancez d’abord le lot.
Stop the queue first.|Arrêtez d’abord la file.
Choose TXT files up to 24,000 characters.|Utilisez des fichiers TXT de 24 000 caractères maximum.
Use up to 12 non-empty texts of 24,000 characters each.|Jusqu’à 12 textes non vides de 24 000 caractères chacun.
Research timeline|Historique des expériences
Local history is optional. Save up to five texts with dates and counts on this device. Turning it off removes all saved entries.|L’historique est facultatif. Conservez jusqu’à cinq textes avec leurs dates et résultats sur cet appareil. La désactivation supprime les entrées enregistrées.
Save locally|Enregistrer sur cet appareil
No experiments saved.|Aucune expérience enregistrée.
Storage unavailable.|Stockage indisponible.
Browser storage unavailable.|Stockage du navigateur indisponible.
Explore a document|Explorer un document
Run a three-model comparison or open an annotated sample to see how the models label each phrase.|Comparez les trois modèles ou ouvrez un exemple annoté pour examiner chaque mention.
Annotated document|Document annoté
Recorded sample · No live timing|Exemple enregistré · Temps non mesuré
Search entities|Rechercher une entité
All|Tout
Consensus requires the same character span and type in at least two models.|Le consensus exige que deux modèles au moins attribuent le même type au même segment.
Choose a highlighted phrase to inspect its context.|Sélectionnez une mention surlignée pour examiner son contexte.
Compare models →|Comparer les modèles →
Entity atlas|Atlas des entités
Reset|Réinitialiser
Lines connect terms found in the same sentence. Co-occurrence does not establish a medical relationship.|Les lignes relient les termes d’une même phrase. Leur cooccurrence n’établit pas de lien médical.
Occurrences|Occurrences
No matching mentions.|Aucune mention trouvée.
No matching entities.|Aucune entité trouvée.
No matching entities|Aucune entité trouvée
Model replay|Relecture
Replay of saved predictions. Steps show outputs, not internal model states.|Relecture des prédictions enregistrées. Chaque étape présente les résultats, sans accès aux états internes.
Play|Lecture
03 / Evaluation|03 / Évaluation
Model Analytics|Analyse des modèles
Model battle|Comparaison des modèles
Cross-model agreement|Accord entre modèles
Jaccard similarity uses unique lowercase text and category. A dash means both sets were empty. Agreement does not measure accuracy.|La similarité de Jaccard compare les termes uniques en minuscules et leur type. Un tiret indique deux ensembles vides. L’accord ne mesure pas la justesse.
Disagreement explorer|Désaccords
Differences|Différences
All mentions|Toutes les mentions
No conflicting predictions.|Aucune prédiction divergente.
No predicted mentions.|Aucune mention prédite.
Model|Modèle
Span|Position
Prediction differences|Prédictions divergentes
Inference time|Temps d’inférence
Server time · current document|Mesure serveur · document actuel
Robustness Lab|Tests de robustesse
Text variations|Variantes du texte
Word influence|Influence d’un mot
Remove one word, rerun all three models, then inspect changes to the remaining mentions. This is a sensitivity test, not a causal explanation.|Retirez un mot et relancez les trois modèles pour étudier les mentions restantes. Ce test de sensibilité ne démontre pas de causalité.
Edit the text or apply a preset. Compare predicted entity sets with the original. Spelling changes can alter the measured overlap.|Modifiez le texte ou appliquez une variante. Comparez les entités avec l’original. L’orthographe peut affecter le chevauchement mesuré.
Lowercase|Minuscules
Typo in first long word|Faute dans le premier mot long
Abbreviate long terms|Abréger les termes longs
Custom edit|Modification libre
Test variation →|Tester la variante →
One additional request to the inference server. The original analysis stays intact.|Une requête supplémentaire au serveur. L’analyse d’origine est conservée.
Open the local server to run new predictions.|Ouvrez le serveur local pour de nouvelles prédictions.
Open the FastAPI app for sensitivity tests.|Ouvrez l’application FastAPI pour les tests de sensibilité.
Choose a variation that changes the document.|Choisissez une variante qui modifie le texte.
Comparing predictions…|Comparaison des prédictions…
Overlap|Similarité
Removed|Retirés
Added|Ajoutés
Explainability Lab|Analyse de sensibilité
Measure influence|Mesurer l’influence
Remove each of the first eight words separately and rerun all three models. Scores show changes in the other mentions, excluding the removed span. Context sensitivity is not a causal explanation.|Retirez successivement chacun des huit premiers mots et relancez les trois modèles. Les scores mesurent la variation des autres mentions, en excluant le mot retiré. Cette sensibilité ne démontre pas de causalité.
Use at least two words.|Utilisez au moins deux mots.
Word|Mot
BC5CDR / Reference|BC5CDR / Référence
Benchmark results|Résultats de référence
Dataset explorer →|Explorer le corpus →
Notebook test reports|Rapports des notebooks
JSON evaluation files|Évaluations JSON
Overall F1|F1 global
Toggle a model below the radar to isolate its profile. Scale 0–100%.|Sélectionnez les modèles sous le radar pour isoler leur profil. Échelle de 0 à 100 %.
Evaluation files ↗|Fichiers d’évaluation ↗
Entity inventory|Inventaire des entités
Entity|Entité
Filters follow Entity Explorer. CSV and JSON export all three models.|Filtres synchronisés avec les entités. Les exports CSV et JSON incluent les trois modèles.
BC5CDR dataset explorer|Explorateur du corpus BC5CDR
Counts computed from the repository’s cleaned CSV files. Frequencies count annotation rows, including repeated mentions.|Calculs issus des CSV nettoyés du dépôt. Chaque annotation compte, y compris les mentions répétées.
Training|Entraînement
Chemical mentions|Mentions chimiques
Disease mentions|Mentions de maladies
Frequent chemicals|Substances fréquentes
Frequent diseases|Maladies fréquentes
Distribution by split|Répartition par ensemble
Explore frequent terms|Explorer les termes fréquents
Original annotations|Annotations originales
Term or PubMed ID|Terme ou identifiant PubMed
BC5CDR labels from the cleaned data. Select a row to read the source passage.|Annotations BC5CDR des données nettoyées. Choisissez une ligne pour lire le passage original.
Loading annotations…|Chargement des annotations…
Cannot open annotations in this browser.|Impossible d’afficher les annotations dans ce navigateur.
Original annotation|Annotation originale
Original document offsets from BC5CDR.|Positions d’origine dans le document BC5CDR.
PDF report|Rapport PDF
NeuroMed AI / Research report|NeuroMed AI / Rapport de recherche
Biomedical entity analysis|Analyse des entités biomédicales
For research only. Model outputs require review. Agreement is not accuracy.|Recherche uniquement. Les prédictions nécessitent une vérification. L’accord ne mesure pas la justesse.
Consensus · at least two matching votes|Consensus · au moins deux votes identiques
Predicted mentions|Mentions prédites
Agreement|Accord
Jaccard similarity of unique text and category pairs. Empty unions appear as dashes.|Similarité de Jaccard des couples terme et type. Les unions vides sont signalées par un tiret.
BC5CDR · reference scores|BC5CDR · scores de référence
Span inventory|Inventaire des positions
Character spans use UTF-16 offsets, excluding the end.|Les positions utilisent les indices UTF-16, borne finale exclue.
Sensitivity test|Test de sensibilité
Commands|Commandes
Find a page or action…|Chercher une page ou action…
Export CSV|Exporter le CSV
Previous page|Page précédente
Next page|Page suivante
Next|Suivant
Back|Retour
Finish|Terminer
Close|Fermer
Open commands|Ouvrir les commandes
Auto preview|Aperçu automatique
Next slide|Diapositive suivante
Previous slide|Diapositive précédente
Zoom in|Agrandir
Zoom out|Réduire
Reset molecular view|Réinitialiser la molécule
Entity type|Type d’entité
Search annotations|Chercher une annotation
Image recognition|Reconnaissance d’image
Category|Catégorie
Word to remove|Mot à retirer
Modified input|Texte modifié
Search commands|Rechercher une commande
Experiment text|Texte de l’expérience
Add a document|Ajouter un document
Skip to content|Aller au contenu
Main|Principal
Interactive molecular illustration. Drag to rotate.|Illustration moléculaire interactive. Faites glisser pour la tourner.
Engraved brain illustration|Gravure du cerveau
NeuroMed AI home|Accueil NeuroMed AI
Offline preview · use the sample library or start FastAPI for custom text.|Aperçu hors ligne · utilisez les exemples ou lancez FastAPI pour vos textes.
New predictions need FastAPI. Launch the server and open http://127.0.0.1:8148/.|Les nouvelles analyses nécessitent FastAPI. Ouvrez http://127.0.0.1:8148/.`
    .split("\n")
    .map((s) => s.split("|")),
);
let fr = false;
try {
  fr = localStorage.nmLang === "fr";
} catch {}
const lang = (en, french) => (fr ? french : en);
function translateText(value) {
  if (!fr) return value;
  const x = value.trim(),
    suffix = x.match(/ [↑↓]$/)?.[0] || "",
    prefix = suffix ? x.slice(0, -2) : x;
  const out = dictionary.has(prefix)
    ? dictionary.get(prefix) + suffix
    : x
        .replace("Neural atlas", "Atlas neuronal")
        .replace("Live prediction · ", "Analyse en direct · ")
        .replace("ms round trip", "ms aller-retour")
        .replace("Truncated input", "Texte tronqué")
        .replace("Approximate token alignment", "Alignement approximatif")
        .replace("Input truncated", "Texte tronqué")
        .replace("labeled tokens", "jetons étiquetés")
        .replace("Recorded", "Enregistré")
        .replace(" words · ", " mots · ")
        .replace(" chars", " caractères")
        .replace("Test support · ", "Test · ")
        .replace("labeled mentions", "mentions annotées")
        .replace(/^(\d+) of (\d+)/, "$1 sur $2")
        .replace(" terms · ", " termes · ")
        .replace(" links", " liens")
        .replace(" documents", " documents")
        .replace(
          "predicted spans have at least two votes. Matching requires identical boundaries and label. Offsets use UTF-16 and exclude the end position.",
          "segments ont au moins deux votes. Les positions et le type doivent correspondre. Indices UTF-16, borne finale exclue.",
        )
        .replace(
          "Repository JSON evaluation files. These values differ from the saved notebook reports.",
          "Évaluations JSON du dépôt. Les scores diffèrent de ceux des notebooks.",
        )
        .replace(
          "Notebook test reports · micro-average. Evaluated mention counts vary by model:",
          "Rapports de test · moyenne micro. Le nombre de mentions évaluées varie selon le modèle :",
        )
        .replace(
          "These are historical scores, independent of this document and of live quantized inference.",
          "Ces scores historiques sont indépendants du document et des modèles quantifiés.",
        )
        .replace(
          "These are historical scores, independent sur this document and of live quantized inference.",
          "Ces scores historiques sont indépendants du document et des modèles quantifiés.",
        )
        .replace(
          "Independent sur this document.",
          "Indépendamment du document.",
        )
        .replace("Independent of this document.", "Indépendamment du document.")
        .replace("Last test", "Dernier test")
        .replace("Text variation", "Variante du texte")
        .replace("Word removal", "Retrait de mot")
        .replace(
          "Jaccard overlap of unique text and type pairs. Removed terms can include the edited word itself.",
          "Indice de Jaccard des couples terme et type. Le mot modifié peut apparaître parmi les suppressions.",
        )
        .replace("Test input truncated.", "Variante tronquée.")
        .replace("Title ·", "Titre ·")
        .replace("Abstract ·", "Résumé ·")
        .replace("Failed to fetch", "Le serveur ne répond pas")
        .replace("Running…", "Traitement…");
  return value.replace(x, () => out);
}
const copies = new WeakMap();
function applyText(node) {
  const parent = node.parentElement;
  if (
    !parent ||
    parent.closest(
      "script,style,textarea,[translate=no],.quote,.excerpt,#context,#word,mark,.mark,#lines",
    )
  )
    return;
  const original = copies.get(node);
  const str =
    original && node.data === original.display ? original.en : node.data;
  const display = translateText(str);
  if (display === node.data) return;
  copies.set(node, { en: str, display });
  node.data = display;
}
function localize(root) {
  if (root.nodeType === 3) return applyText(root);
  if (root.nodeType !== 1 || root.matches("script,style,[translate=no]"))
    return;
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) applyText(walk.currentNode);
  for (const el of [
    root,
    ...all("[title],[aria-label],[placeholder],[alt]", root),
  ]) {
    for (const a of ["title", "aria-label", "placeholder", "alt"])
      if (el.hasAttribute(a)) {
        const prev = el.getAttribute("data-en-" + a) || el.getAttribute(a);
        el.setAttribute("data-en-" + a, prev);
        el.setAttribute(a, translateText(prev));
      }
  }
}
function setLang() {
  document.documentElement.lang = fr ? "fr" : "en";
  $("language").textContent = fr ? "EN" : "FR";
  localize(document.body);
  document.title = "NeuroMed AI · " + translateText(titles[page]);
  graphScene?.refresh();
}
const observer = new MutationObserver((records) => {
  for (const r of records)
    for (const n of r.addedNodes) if (n.isConnected) localize(n);
});
observer.observe(document.body, { subtree: true, childList: true });
$("language").onclick = () => {
  fr = !fr;
  try {
    localStorage.nmLang = fr ? "fr" : "en";
  } catch {}
  setLang();
  if (!$("guide").hidden) tourStep();
};
