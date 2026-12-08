# RefSeq release 238 against the pinned release 237: what would change

Written by `bun run release-compare` on 2026-12-08. **Nothing was rebuilt and nothing in the
database changed**; this is the look-first option of the open question on when to move the pin.

Which release each file is was not taken on trust. NCBI publishes an md5 per file per release, and both
sides match theirs:

| file | md5 | NCBI's manifest |
|---|---|---|
| the pinned 237 | `4491799651740f49c8f6a011cf9a96e5` | `release-catalog/archive/release237.files.installed` |
| release 238 | `11660db0524ea3a09468b969bb7cf31f` | `release-catalog/release238.files.installed` |

Each release holds one genomic GBFF for this division, so the comparison is whole: 18235 records
in 237, 18220 in 238.

**Release 238 adds no accession that 237 does not already have** (0), and removes 15.
That is surprising for two releases apart and was checked rather than assumed: the removed accessions are
suppressed at NCBI, and the file counts come from the two files NCBI's own manifests name.

## Our live species' records

2325 live species carry a record. Against release 238:

| what happened | species |
|---|---|
| unchanged | 2325 |
| replaced | 0 |
| gone | 0 |

## The records the curation audit found wrong

An audit entry holds for one accession.version: when the record is replaced the finding no longer applies and
the species is graded on the new record, so these are the entries a move of the pin would re-open.

44 audited records: unchanged 44.

| record | species | finding | what happened | version in 238 |
|---|---|---|---|---|
| NC_001947.1 | Pelomedusa subrufa | sequence_errors | unchanged | NC_001947.1 |
| NC_003162.1 | Saurida undosquamis | other_species | unchanged | NC_003162.1 |
| NC_004744.1 | Lepisosteus oculatus | other_species | unchanged | NC_004744.1 |
| NC_006516.1 | Metachirus nudicaudatus | other_species | unchanged | NC_006516.1 |
| NC_009729.1 | Paleosuchus palpebrosus | truncated | unchanged | NC_009729.1 |
| NC_012706.1 | Bos javanicus | other_species | unchanged | NC_012706.1 |
| NC_012775.1 | Saimiri sciureus | other_species | unchanged | NC_012775.1 |
| NC_020020.1 | Homarus gammarus | truncated | unchanged | NC_020020.1 |
| NC_020656.1 | Ovis ammon | specimen_doubt | unchanged | NC_020656.1 |
| NC_022150.1 | Emberiza aureola | other_species | unchanged | NC_022150.1 |
| NC_022452.1 | Anas crecca | sequence_errors | unchanged | NC_022452.1 |
| NC_022929.1 | Hemiculter leucisculus | other_species | unchanged | NC_022929.1 |
| NC_023969.1 | Aix galericulata | chimera | unchanged | NC_023969.1 |
| NC_023972.1 | Nemipterus japonicus | other_species | unchanged | NC_023972.1 |
| NC_024280.1 | Ceryle rudis | chimera | unchanged | NC_024280.1 |
| NC_024750.1 | Tadorna tadorna | other_species | unchanged | NC_024750.1 |
| NC_024922.1 | Netta rufina | chimera | unchanged | NC_024922.1 |
| NC_025576.1 | Coregonus peled | other_species | unchanged | NC_025576.1 |
| NC_025648.1 | Coregonus ussuriensis | other_species | unchanged | NC_025648.1 |
| NC_025665.1 | Seriolella porosa | chimera | unchanged | NC_025665.1 |
| NC_026223.1 | Periparus ater | other_species | unchanged | NC_026223.1 |
| NC_027277.1 | Coregonus autumnalis | other_species | unchanged | NC_027277.1 |
| NC_028162.1 | Otus scops | other_species | unchanged | NC_028162.1 |
| NC_028188.1 | Turdus merula | other_species | unchanged | NC_028188.1 |
| NC_028346.1 | Spatula clypeata | sequence_errors | unchanged | NC_028346.1 |
| NC_030323.1 | Netuma thalassina | one_genome_names | unchanged | NC_030323.1 |
| NC_033967.1 | Ninox strenua | sequence_errors | unchanged | NC_033967.1 |
| NC_035806.1 | Aquila heliaca | other_species | unchanged | NC_035806.1 |
| NC_035868.1 | Alcedo atthis | chimera | unchanged | NC_035868.1 |
| NC_035877.1 | Corvus coronoides | chimera | unchanged | NC_035877.1 |
| NC_037970.1 | Raja asterias | other_species | unchanged | NC_037970.1 |
| NC_041251.1 | Hydrobates castro | other_species | unchanged | NC_041251.1 |
| NC_041578.1 | Rallus aquaticus | other_species | unchanged | NC_041578.1 |
| NC_044648.1 | Tringa totanus | sequence_errors | unchanged | NC_044648.1 |
| NC_045222.1 | Arius maculatus | one_genome_names | unchanged | NC_045222.1 |
| NC_045368.1 | Agapornis pullarius | other_species | unchanged | NC_045368.1 |
| NC_046016.1 | Rhizoprionodon acutus | other_species | unchanged | NC_046016.1 |
| NC_060591.1 | Echis carinatus | other_species | unchanged | NC_060591.1 |
| NC_060592.1 | Echis coloratus | other_species | unchanged | NC_060592.1 |
| NC_061386.1 | Bagrus docmak | truncated | unchanged | NC_061386.1 |
| NC_064163.1 | Aotus vociferans | other_species | unchanged | NC_064163.1 |
| NC_066918.1 | Pomoxis annularis | other_species | unchanged | NC_066918.1 |
| NC_069041.1 | Solenocera melantho | other_species | unchanged | NC_069041.1 |
| NC_072260.1 | Negaprion brevirostris | other_species | unchanged | NC_072260.1 |

## The 15 records release 238 dropped

None belongs to a species of ours; they are listed so the claim can be checked rather than believed.

| record | organism |
|---|---|
| NC_003060.1 | Spizellomyces punctatus |
| NC_008282.1 | Aspergillus oryzae RIB40 |
| NC_008832.4 | Placozoan sp. BZ10101 |
| NC_008833.4 | Placozoan sp. BZ49 |
| NC_008834.4 | Placozoan sp. BZ2423 |
| NC_012423.1 | Haemoproteus sp. jb1.JA27 |
| NC_012425.1 | Haemoproteus sp. jb2.SEW5141 |
| NC_012426.1 | Plasmodium relictum |
| NC_021117.1 | Clathrina clathrus |
| NC_031334.1 | Sarcoptes scabiei |
| NC_037730.1 | Pichia kudriavzevii |
| NC_061412.1 | Anthus roseatus |
| NC_080967.1 | Hanseniaspora meyeri |
| NC_082591.1 | Dendrobium nobile |
| NC_085455.1 | Cercospora beticola |
