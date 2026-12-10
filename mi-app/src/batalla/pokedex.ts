import type { Especie, EstadBase, Tipo } from './tipos'

const TABLA = `
1 Bulbasaur;Planta Veneno;45 49 49 65 65 45
2 Ivysaur;;60 62 63 80 80 60
3 Venusaur;;80 82 83 100 100 80
4 Charmander;Fuego;39 52 43 60 50 65
5 Charmeleon;;58 64 58 80 65 80
6 Charizard;Fuego Volador;78 84 78 109 85 100
7 Squirtle;Agua;44 48 65 50 64 43
8 Wartortle;;59 63 80 65 80 58
9 Blastoise;;79 83 100 85 105 78
10 Caterpie;Bicho;45 30 35 20 20 45
11 Metapod;;50 20 55 25 25 30
12 Butterfree;Bicho Volador;60 45 50 90 80 70
13 Weedle;Bicho Veneno;40 35 30 20 20 50
14 Kakuna;;45 25 50 25 25 35
15 Beedrill;;65 90 40 45 80 75
16 Pidgey;Normal Volador;40 45 40 35 35 56
17 Pidgeotto;;63 60 55 50 50 71
18 Pidgeot;;83 80 75 70 70 101
19 Rattata;Normal;30 56 35 25 35 72
20 Raticate;;55 81 60 50 70 97
21 Spearow;Normal Volador;40 60 30 31 31 70
22 Fearow;;65 90 65 61 61 100
23 Ekans;Veneno;35 60 44 40 54 55
24 Arbok;;60 95 69 65 79 80
25 Pikachu;Eléctrico;35 55 40 50 50 90
26 Raichu;;60 90 55 90 80 110
27 Sandshrew;Tierra;50 75 85 20 30 40
28 Sandslash;;75 100 110 45 55 65
29 Nidoran♀;Veneno;55 47 52 40 40 41
30 Nidorina;;70 62 67 55 55 56
31 Nidoqueen;Veneno Tierra;90 92 87 75 85 76
32 Nidoran♂;Veneno;46 57 40 40 40 50
33 Nidorino;;61 72 57 55 55 65
34 Nidoking;Veneno Tierra;81 102 77 85 75 85
35 Clefairy;Hada;70 45 48 60 65 35
36 Clefable;;95 70 73 95 90 60
37 Vulpix;Fuego;38 41 40 50 65 65
38 Ninetales;;73 76 75 81 100 100
39 Jigglypuff;Normal Hada;115 45 20 45 25 20
40 Wigglytuff;;140 70 45 85 50 45
41 Zubat;Veneno Volador;40 45 35 30 40 55
42 Golbat;;75 80 70 65 75 90
43 Oddish;Planta Veneno;45 50 55 75 65 30
44 Gloom;;60 65 70 85 75 40
45 Vileplume;;75 80 85 110 90 50
46 Paras;Bicho Planta;35 70 55 45 55 25
47 Parasect;;60 95 80 60 80 30
48 Venonat;Bicho Veneno;60 55 50 40 55 45
49 Venomoth;;70 65 60 90 75 90
50 Diglett;Tierra;10 55 25 35 45 95
51 Dugtrio;;35 100 50 50 70 120
52 Meowth;Normal;40 45 35 40 40 90
53 Persian;;65 70 60 65 65 115
54 Psyduck;Agua;50 52 48 65 50 55
55 Golduck;;80 82 78 95 80 85
56 Mankey;Lucha;40 80 35 35 45 70
57 Primeape;;65 105 60 60 70 95
58 Growlithe;Fuego;55 70 45 70 50 60
59 Arcanine;;90 110 80 100 80 95
60 Poliwag;Agua;40 50 40 40 40 90
61 Poliwhirl;;65 65 65 50 50 90
62 Poliwrath;Agua Lucha;90 95 95 70 90 70
63 Abra;Psíquico;25 20 15 105 55 90
64 Kadabra;;40 35 30 120 70 105
65 Alakazam;;55 50 45 135 95 120
66 Machop;Lucha;70 80 50 35 35 35
67 Machoke;;80 100 70 50 60 45
68 Machamp;;90 130 80 65 85 55
69 Bellsprout;Planta Veneno;50 75 35 70 30 40
70 Weepinbell;;65 90 50 85 45 55
71 Victreebel;;80 105 65 100 70 70
72 Tentacool;Agua Veneno;40 40 35 50 100 70
73 Tentacruel;;80 70 65 80 120 100
74 Geodude;Roca Tierra;40 80 100 30 30 20
75 Graveler;;55 95 115 45 45 35
76 Golem;;80 120 130 55 65 45
77 Ponyta;Fuego;50 85 55 65 65 90
78 Rapidash;;65 100 70 80 80 105
79 Slowpoke;Agua Psíquico;90 65 65 40 40 15
80 Slowbro;;95 75 110 100 80 30
81 Magnemite;Eléctrico Acero;25 35 70 95 55 45
82 Magneton;;50 60 95 120 70 70
83 Farfetch'd;Normal Volador;52 90 55 58 62 60
84 Doduo;Normal Volador;35 85 45 35 35 75
85 Dodrio;;60 110 70 60 60 110
86 Seel;Agua;65 45 55 45 70 45
87 Dewgong;Agua Hielo;90 70 80 70 95 70
88 Grimer;Veneno;80 80 50 40 50 25
89 Muk;;105 105 75 65 100 50
90 Shellder;Agua;30 65 100 45 25 40
91 Cloyster;Agua Hielo;50 95 180 85 45 70
92 Gastly;Fantasma Veneno;30 35 30 100 35 80
93 Haunter;;45 50 45 115 55 95
94 Gengar;;60 65 60 130 75 110
95 Onix;Roca Tierra;35 45 160 30 45 70
96 Drowzee;Psíquico;60 48 45 43 90 42
97 Hypno;;85 73 70 73 115 67
98 Krabby;Agua;30 105 90 25 25 50
99 Kingler;;55 130 115 50 50 75
100 Voltorb;Eléctrico;40 30 50 55 55 100
101 Electrode;;60 50 70 80 80 150
102 Exeggcute;Planta Psíquico;60 40 80 60 45 40
103 Exeggutor;;95 95 85 125 75 55
104 Cubone;Tierra;50 50 95 40 50 35
105 Marowak;;60 80 110 50 80 45
106 Hitmonlee;Lucha;50 120 53 35 110 87
107 Hitmonchan;;50 105 79 35 110 76
108 Lickitung;Normal;90 55 75 60 75 30
109 Koffing;Veneno;40 65 95 60 45 35
110 Weezing;;65 90 120 85 70 60
111 Rhyhorn;Tierra Roca;80 85 95 30 30 25
112 Rhydon;;105 130 120 45 45 40
113 Chansey;Normal;250 5 5 35 105 50
114 Tangela;Planta;65 55 115 100 40 60
115 Kangaskhan;Normal;105 95 80 40 80 90
116 Horsea;Agua;30 40 70 70 25 60
117 Seadra;;55 65 95 95 45 85
118 Goldeen;Agua;45 67 60 35 50 63
119 Seaking;;80 92 65 65 80 68
120 Staryu;Agua;30 45 55 70 55 85
121 Starmie;Agua Psíquico;60 75 85 100 85 115
122 Mr. Mime;Psíquico Hada;40 45 65 100 120 90
123 Scyther;Bicho Volador;70 110 80 55 80 105
124 Jynx;Hielo Psíquico;65 50 35 115 95 95
125 Electabuzz;Eléctrico;65 83 57 95 85 105
126 Magmar;Fuego;65 95 57 100 85 93
127 Pinsir;Bicho;65 125 100 55 70 85
128 Tauros;Normal;75 100 95 40 70 110
129 Magikarp;Agua;20 10 55 15 20 80
130 Gyarados;Agua Volador;95 125 79 60 100 81
131 Lapras;Agua Hielo;130 85 80 85 95 60
132 Ditto;Normal;48 48 48 48 48 48
133 Eevee;;55 55 50 45 65 55
134 Vaporeon;Agua;130 65 60 110 95 65
135 Jolteon;Eléctrico;65 65 60 110 95 130
136 Flareon;Fuego;65 130 60 95 110 65
137 Porygon;Normal;65 60 70 85 75 40
138 Omanyte;Roca Agua;35 40 100 90 55 35
139 Omastar;;70 60 125 115 70 55
140 Kabuto;;30 80 90 55 45 55
141 Kabutops;;60 115 105 65 70 80
142 Aerodactyl;Roca Volador;80 105 65 60 75 130
143 Snorlax;Normal;160 110 65 65 110 30
144 Articuno;Hielo Volador;90 85 100 95 125 85
145 Zapdos;Eléctrico Volador;90 90 85 125 90 100
146 Moltres;Fuego Volador;90 100 90 125 85 90
147 Dratini;Dragón;41 64 45 50 50 50
148 Dragonair;;61 84 65 70 70 70
149 Dragonite;Dragón Volador;91 134 95 100 100 80
150 Mewtwo;Psíquico;106 110 90 154 90 130
151 Mew;;100 100 100 100 100 100
152 Chikorita;Planta;45 49 65 49 65 45
153 Bayleef;;60 62 80 63 80 60
154 Meganium;;80 82 100 83 100 80
155 Cyndaquil;Fuego;39 52 43 60 50 65
156 Quilava;;58 64 58 80 65 80
157 Typhlosion;;78 84 78 109 85 100
158 Totodile;Agua;50 65 64 44 48 43
159 Croconaw;;65 80 80 59 63 58
160 Feraligatr;;85 105 100 79 83 78
161 Sentret;Normal;35 46 34 35 45 20
162 Furret;;85 76 64 45 55 90
163 Hoothoot;Normal Volador;60 30 30 36 56 50
164 Noctowl;;100 50 50 86 96 70
165 Ledyba;Bicho Volador;40 20 30 40 80 55
166 Ledian;;55 35 50 55 110 85
167 Spinarak;Bicho Veneno;40 60 40 40 40 30
168 Ariados;;70 90 70 60 70 40
169 Crobat;Veneno Volador;85 90 80 70 80 130
170 Chinchou;Agua Eléctrico;75 38 38 56 56 67
171 Lanturn;;125 58 58 76 76 67
172 Pichu;Eléctrico;20 40 15 35 35 60
173 Cleffa;Hada;50 25 28 45 55 15
174 Igglybuff;Normal Hada;90 30 15 40 20 15
175 Togepi;Hada;35 20 65 40 65 20
176 Togetic;Hada Volador;55 40 85 80 105 40
177 Natu;Psíquico Volador;40 50 45 70 45 70
178 Xatu;;65 75 70 95 70 95
179 Mareep;Eléctrico;55 40 40 65 45 35
180 Flaaffy;;70 55 55 80 60 45
181 Ampharos;;90 75 85 115 90 55
182 Bellossom;Planta;75 80 95 90 100 50
183 Marill;Agua Hada;70 20 50 20 50 40
184 Azumarill;;100 50 80 60 80 50
185 Sudowoodo;Roca;70 100 115 30 65 30
186 Politoed;Agua;90 75 75 90 100 70
187 Hoppip;Planta Volador;35 35 40 35 55 50
188 Skiploom;;55 45 50 45 65 80
189 Jumpluff;;75 55 70 55 95 110
190 Aipom;Normal;55 70 55 40 55 85
191 Sunkern;Planta;30 30 30 30 30 30
192 Sunflora;;75 75 55 105 85 30
193 Yanma;Bicho Volador;65 65 45 75 45 95
194 Wooper;Agua Tierra;55 45 45 25 25 15
195 Quagsire;;95 85 85 65 65 35
196 Espeon;Psíquico;65 65 60 130 95 110
197 Umbreon;Siniestro;95 65 110 60 130 65
198 Murkrow;Siniestro Volador;60 85 42 85 42 91
199 Slowking;Agua Psíquico;95 75 80 100 110 30
200 Misdreavus;Fantasma;60 60 60 85 85 85
201 Unown;Psíquico;48 72 48 72 48 48
202 Wobbuffet;;190 33 58 33 58 33
203 Girafarig;Normal Psíquico;70 80 65 90 65 85
204 Pineco;Bicho;50 65 90 35 35 15
205 Forretress;Bicho Acero;75 90 140 60 60 40
206 Dunsparce;Normal;100 70 70 65 65 45
207 Gligar;Tierra Volador;65 75 105 35 65 85
208 Steelix;Acero Tierra;75 85 200 55 65 30
209 Snubbull;Hada;60 80 50 40 40 30
210 Granbull;;90 120 75 60 60 45
211 Qwilfish;Agua Veneno;65 95 85 55 55 85
212 Scizor;Bicho Acero;70 130 100 55 80 65
213 Shuckle;Bicho Roca;20 10 230 10 230 5
214 Heracross;Bicho Lucha;80 125 75 40 95 85
215 Sneasel;Siniestro Hielo;55 95 55 35 75 115
216 Teddiursa;Normal;60 80 50 50 50 40
217 Ursaring;;90 130 75 75 75 55
218 Slugma;Fuego;40 40 40 70 40 20
219 Magcargo;Fuego Roca;60 50 120 90 80 30
220 Swinub;Hielo Tierra;50 50 40 30 30 50
221 Piloswine;;100 100 80 60 60 50
222 Corsola;Agua Roca;55 55 85 65 85 35
223 Remoraid;Agua;35 65 35 65 35 65
224 Octillery;;75 105 75 105 75 45
225 Delibird;Hielo Volador;45 55 45 65 45 75
226 Mantine;Agua Volador;85 40 70 80 140 70
227 Skarmory;Acero Volador;65 80 140 40 70 70
228 Houndour;Siniestro Fuego;45 60 30 80 50 65
229 Houndoom;;75 90 50 110 80 95
230 Kingdra;Agua Dragón;75 95 95 95 95 85
231 Phanpy;Tierra;90 60 60 40 40 40
232 Donphan;;90 120 120 60 60 50
233 Porygon2;Normal;85 80 90 105 95 60
234 Stantler;;73 95 62 85 65 85
235 Smeargle;;55 20 35 20 45 75
236 Tyrogue;Lucha;35 35 35 35 35 35
237 Hitmontop;;50 95 95 35 110 70
238 Smoochum;Hielo Psíquico;45 30 15 85 65 65
239 Elekid;Eléctrico;45 63 37 65 55 95
240 Magby;Fuego;45 75 37 70 55 83
241 Miltank;Normal;95 80 105 40 70 100
242 Blissey;;255 10 10 75 135 55
243 Raikou;Eléctrico;90 85 75 115 100 115
244 Entei;Fuego;115 115 85 90 75 100
245 Suicune;Agua;100 75 115 90 115 85
246 Larvitar;Roca Tierra;50 64 50 45 50 41
247 Pupitar;;70 84 70 65 70 51
248 Tyranitar;Roca Siniestro;100 134 110 95 100 61
249 Lugia;Psíquico Volador;106 90 130 90 154 110
250 Ho-Oh;Fuego Volador;106 130 90 110 154 90
251 Celebi;Psíquico Planta;100 100 100 100 100 100
252 Treecko;Planta;40 45 35 65 55 70
253 Grovyle;;50 65 45 85 65 95
254 Sceptile;;70 85 65 105 85 120
255 Torchic;Fuego;45 60 40 70 50 45
256 Combusken;Fuego Lucha;60 85 60 85 60 55
257 Blaziken;;80 120 70 110 70 80
258 Mudkip;Agua;50 70 50 50 50 40
259 Marshtomp;Agua Tierra;70 85 70 60 70 50
260 Swampert;;100 110 90 85 90 60
261 Poochyena;Siniestro;35 55 35 30 30 35
262 Mightyena;;70 90 70 60 60 70
263 Zigzagoon;Normal;38 30 41 30 41 60
264 Linoone;;78 70 61 50 61 100
265 Wurmple;Bicho;45 45 35 20 30 20
266 Silcoon;;50 35 55 25 25 15
267 Beautifly;Bicho Volador;60 70 50 100 50 65
268 Cascoon;Bicho;50 35 55 25 25 15
269 Dustox;Bicho Veneno;60 50 70 50 90 65
270 Lotad;Agua Planta;40 30 30 40 50 30
271 Lombre;;60 50 50 60 70 50
272 Ludicolo;;80 70 70 90 100 70
273 Seedot;Planta;40 40 50 30 30 30
274 Nuzleaf;Planta Siniestro;70 70 40 60 40 60
275 Shiftry;;90 100 60 90 60 80
276 Taillow;Normal Volador;40 55 30 30 30 85
277 Swellow;;60 85 60 75 50 125
278 Wingull;Agua Volador;40 30 30 55 30 85
279 Pelipper;;60 50 100 95 70 65
280 Ralts;Psíquico Hada;28 25 25 45 35 40
281 Kirlia;;38 35 35 65 55 50
282 Gardevoir;;68 65 65 125 115 80
283 Surskit;Bicho Agua;40 30 32 50 52 65
284 Masquerain;Bicho Volador;70 60 62 100 82 80
285 Shroomish;Planta;60 40 60 40 60 35
286 Breloom;Planta Lucha;60 130 80 60 60 70
287 Slakoth;Normal;60 60 60 35 35 30
288 Vigoroth;;80 80 80 55 55 90
289 Slaking;;150 160 100 95 65 100
290 Nincada;Bicho Tierra;31 45 90 30 30 40
291 Ninjask;Bicho Volador;61 90 45 50 50 160
292 Shedinja;Bicho Fantasma;1 90 45 30 30 40
293 Whismur;Normal;64 51 23 51 23 28
294 Loudred;;84 71 43 71 43 48
295 Exploud;;104 91 63 91 73 68
296 Makuhita;Lucha;72 60 30 20 30 25
297 Hariyama;;144 120 60 40 60 50
298 Azurill;Normal Hada;50 20 40 20 40 20
299 Nosepass;Roca;30 45 135 45 90 30
300 Skitty;Normal;50 45 45 35 35 50
301 Delcatty;;70 65 65 55 55 70
302 Sableye;Siniestro Fantasma;50 75 75 65 65 50
303 Mawile;Acero Hada;50 85 85 55 55 50
304 Aron;Acero Roca;50 70 100 40 40 30
305 Lairon;;60 90 140 50 50 40
306 Aggron;;70 110 180 60 60 50
307 Meditite;Lucha Psíquico;30 40 55 40 55 60
308 Medicham;;60 60 75 60 75 80
309 Electrike;Eléctrico;40 45 40 65 40 65
310 Manectric;;70 75 60 105 60 105
311 Plusle;;60 50 40 85 75 95
312 Minun;;60 40 50 75 85 95
313 Volbeat;Bicho;65 73 75 47 85 85
314 Illumise;;65 47 75 73 85 85
315 Roselia;Planta Veneno;50 60 45 100 80 65
316 Gulpin;Veneno;70 43 53 43 53 40
317 Swalot;;100 73 83 73 83 55
318 Carvanha;Agua Siniestro;45 90 20 65 20 65
319 Sharpedo;;70 120 40 95 40 95
320 Wailmer;Agua;130 70 35 70 35 60
321 Wailord;;170 90 45 90 45 60
322 Numel;Fuego Tierra;60 60 40 65 45 35
323 Camerupt;;70 100 70 105 75 40
324 Torkoal;Fuego;70 85 140 85 70 20
325 Spoink;Psíquico;60 25 35 70 80 60
326 Grumpig;;80 45 65 90 110 80
327 Spinda;Normal;60 60 60 60 60 60
328 Trapinch;Tierra;45 100 45 45 45 10
329 Vibrava;Tierra Dragón;50 70 50 50 50 70
330 Flygon;;80 100 80 80 80 100
331 Cacnea;Planta;50 85 40 85 40 35
332 Cacturne;Planta Siniestro;70 115 60 115 60 55
333 Swablu;Normal Volador;45 40 60 40 75 50
334 Altaria;Dragón Volador;75 70 90 70 105 80
335 Zangoose;Normal;73 115 60 60 60 90
336 Seviper;Veneno;73 100 60 100 60 65
337 Lunatone;Roca Psíquico;90 55 65 95 85 70
338 Solrock;;90 95 85 55 65 70
339 Barboach;Agua Tierra;50 48 43 46 41 60
340 Whiscash;;110 78 73 76 71 60
341 Corphish;Agua;43 80 65 50 35 35
342 Crawdaunt;Agua Siniestro;63 120 85 90 55 55
343 Baltoy;Tierra Psíquico;40 40 55 40 70 55
344 Claydol;;60 70 105 70 120 75
345 Lileep;Roca Planta;66 41 77 61 87 23
346 Cradily;;86 81 97 81 107 43
347 Anorith;Roca Bicho;45 95 50 40 50 75
348 Armaldo;;75 125 100 70 80 45
349 Feebas;Agua;20 15 20 10 55 80
350 Milotic;;95 60 79 100 125 81
351 Castform;Normal;70 70 70 70 70 70
352 Kecleon;;60 90 70 60 120 40
353 Shuppet;Fantasma;44 75 35 63 33 45
354 Banette;;64 115 65 83 63 65
355 Duskull;;20 40 90 30 90 25
356 Dusclops;;40 70 130 60 130 25
357 Tropius;Planta Volador;99 68 83 72 87 51
358 Chimecho;Psíquico;75 50 80 95 90 65
359 Absol;Siniestro;65 130 60 75 60 75
360 Wynaut;Psíquico;95 23 48 23 48 23
361 Snorunt;Hielo;50 50 50 50 50 50
362 Glalie;;80 80 80 80 80 80
363 Spheal;Hielo Agua;70 40 50 55 50 25
364 Sealeo;;90 60 70 75 70 45
365 Walrein;;110 80 90 95 90 65
366 Clamperl;Agua;35 64 85 74 55 32
367 Huntail;;55 104 105 94 75 52
368 Gorebyss;;55 84 105 114 75 52
369 Relicanth;Agua Roca;100 90 130 45 65 55
370 Luvdisc;Agua;43 30 55 40 65 97
371 Bagon;Dragón;45 75 60 40 30 50
372 Shelgon;;65 95 100 60 50 50
373 Salamence;Dragón Volador;95 135 80 110 80 100
374 Beldum;Acero Psíquico;40 55 80 35 60 30
375 Metang;;60 75 100 55 80 50
376 Metagross;;80 135 130 95 90 70
377 Regirock;Roca;80 100 200 50 100 50
378 Regice;Hielo;80 50 100 100 200 50
379 Registeel;Acero;80 75 150 75 150 50
380 Latias;Dragón Psíquico;80 80 90 110 130 110
381 Latios;;80 90 80 130 110 110
382 Kyogre;Agua;100 100 90 150 140 90
383 Groudon;Tierra;100 150 140 100 90 90
384 Rayquaza;Dragón Volador;105 150 90 150 90 95
385 Jirachi;Acero Psíquico;100 100 100 100 100 100
386 Deoxys;Psíquico;50 150 50 150 50 150
387 Turtwig;Planta;55 68 64 45 55 31
388 Grotle;;75 89 85 55 65 36
389 Torterra;Planta Tierra;95 109 105 75 85 56
390 Chimchar;Fuego;44 58 44 58 44 61
391 Monferno;Fuego Lucha;64 78 52 78 52 81
392 Infernape;;76 104 71 104 71 108
393 Piplup;Agua;53 51 53 61 56 40
394 Prinplup;;64 66 68 81 76 50
395 Empoleon;Agua Acero;84 86 88 111 101 60
396 Starly;Normal Volador;40 55 30 30 30 60
397 Staravia;;55 75 50 40 40 80
398 Staraptor;;85 120 70 50 60 100
399 Bidoof;Normal;59 45 40 35 40 31
400 Bibarel;Normal Agua;79 85 60 55 60 71
401 Kricketot;Bicho;37 25 41 25 41 25
402 Kricketune;;77 85 51 55 51 65
403 Shinx;Eléctrico;45 65 34 40 34 45
404 Luxio;;60 85 49 60 49 60
405 Luxray;;80 120 79 95 79 70
406 Budew;Planta Veneno;40 30 35 50 70 55
407 Roserade;;60 70 65 125 105 90
408 Cranidos;Roca;67 125 40 30 30 58
409 Rampardos;;97 165 60 65 50 58
410 Shieldon;Roca Acero;30 42 118 42 88 30
411 Bastiodon;;60 52 168 47 138 30
412 Burmy;Bicho;40 29 45 29 45 36
413 Wormadam;Bicho Planta;60 59 85 79 105 36
414 Mothim;Bicho Volador;70 94 50 94 50 66
415 Combee;;30 30 42 30 42 70
416 Vespiquen;;70 80 102 80 102 40
417 Pachirisu;Eléctrico;60 45 70 45 90 95
418 Buizel;Agua;55 65 35 60 30 85
419 Floatzel;;85 105 55 85 50 115
420 Cherubi;Planta;45 35 45 62 53 35
421 Cherrim;;70 60 70 87 78 85
422 Shellos;Agua;76 48 48 57 62 34
423 Gastrodon;Agua Tierra;111 83 68 92 82 39
424 Ambipom;Normal;75 100 66 60 66 115
425 Drifloon;Fantasma Volador;90 50 34 60 44 70
426 Drifblim;;150 80 44 90 54 80
427 Buneary;Normal;55 66 44 44 56 85
428 Lopunny;;65 76 84 54 96 105
429 Mismagius;Fantasma;60 60 60 105 105 105
430 Honchkrow;Siniestro Volador;100 125 52 105 52 71
431 Glameow;Normal;49 55 42 42 37 85
432 Purugly;;71 82 64 64 59 112
433 Chingling;Psíquico;45 30 50 65 50 45
434 Stunky;Veneno Siniestro;63 63 47 41 41 74
435 Skuntank;;103 93 67 71 61 84
436 Bronzor;Acero Psíquico;57 24 86 24 86 23
437 Bronzong;;67 89 116 79 116 33
438 Bonsly;Roca;50 80 95 10 45 10
439 Mime Jr.;Psíquico Hada;20 25 45 70 90 60
440 Happiny;Normal;100 5 5 15 65 30
441 Chatot;Normal Volador;76 65 45 92 42 91
442 Spiritomb;Fantasma Siniestro;50 92 108 92 108 35
443 Gible;Dragón Tierra;58 70 45 40 45 42
444 Gabite;;68 90 65 50 55 82
445 Garchomp;;108 130 95 80 85 102
446 Munchlax;Normal;135 85 40 40 85 5
447 Riolu;Lucha;40 70 40 35 40 60
448 Lucario;Lucha Acero;70 110 70 115 70 90
449 Hippopotas;Tierra;68 72 78 38 42 32
450 Hippowdon;;108 112 118 68 72 47
451 Skorupi;Veneno Bicho;40 50 90 30 55 65
452 Drapion;Veneno Siniestro;70 90 110 60 75 95
453 Croagunk;Veneno Lucha;48 61 40 61 40 50
454 Toxicroak;;83 106 65 86 65 85
455 Carnivine;Planta;74 100 72 90 72 46
456 Finneon;Agua;49 49 56 49 61 66
457 Lumineon;;69 69 76 69 86 91
458 Mantyke;Agua Volador;45 20 50 60 120 50
459 Snover;Planta Hielo;60 62 50 62 60 40
460 Abomasnow;;90 92 75 92 85 60
461 Weavile;Siniestro Hielo;70 120 65 45 85 125
462 Magnezone;Eléctrico Acero;70 70 115 130 90 60
463 Lickilicky;Normal;110 85 95 80 95 50
464 Rhyperior;Tierra Roca;115 140 130 55 55 40
465 Tangrowth;Planta;100 100 125 110 50 50
466 Electivire;Eléctrico;75 123 67 95 85 95
467 Magmortar;Fuego;75 95 67 125 95 83
468 Togekiss;Hada Volador;85 50 95 120 115 80
469 Yanmega;Bicho Volador;86 76 86 116 56 95
470 Leafeon;Planta;65 110 130 60 65 95
471 Glaceon;Hielo;65 60 110 130 95 65
472 Gliscor;Tierra Volador;75 95 125 45 75 95
473 Mamoswine;Hielo Tierra;110 130 80 70 60 80
474 Porygon-Z;Normal;85 80 70 135 75 90
475 Gallade;Psíquico Lucha;68 125 65 65 115 80
476 Probopass;Roca Acero;60 55 145 75 150 40
477 Dusknoir;Fantasma;45 100 135 65 135 45
478 Froslass;Hielo Fantasma;70 80 70 80 70 110
479 Rotom;Eléctrico Fantasma;50 50 77 95 77 91
480 Uxie;Psíquico;75 75 130 75 130 95
481 Mesprit;;80 105 105 105 105 80
482 Azelf;;75 125 70 125 70 115
483 Dialga;Acero Dragón;100 120 120 150 100 90
484 Palkia;Agua Dragón;90 120 100 150 120 100
485 Heatran;Fuego Acero;91 90 106 130 106 77
486 Regigigas;Normal;110 160 110 80 110 100
487 Giratina;Fantasma Dragón;150 100 120 100 120 90
488 Cresselia;Psíquico;120 70 120 75 130 85
489 Phione;Agua;80 80 80 80 80 80
490 Manaphy;;100 100 100 100 100 100
491 Darkrai;Siniestro;70 90 90 135 90 125
492 Shaymin;Planta;100 100 100 100 100 100
493 Arceus;Normal;120 120 120 120 120 120
494 Victini;Psíquico Fuego;100 100 100 100 100 100
495 Snivy;Planta;45 45 55 45 55 63
496 Servine;;60 60 75 60 75 83
497 Serperior;;75 75 95 75 95 113
498 Tepig;Fuego;65 63 45 45 45 45
499 Pignite;Fuego Lucha;90 93 55 70 55 55
500 Emboar;;110 123 65 100 65 65
501 Oshawott;Agua;55 55 45 63 45 45
502 Dewott;;75 75 60 83 60 60
503 Samurott;;95 100 85 108 70 70
504 Patrat;Normal;45 55 39 35 39 42
505 Watchog;;60 85 69 60 69 77
506 Lillipup;;45 60 45 25 45 55
507 Herdier;;65 80 65 35 65 60
508 Stoutland;;85 110 90 45 90 80
509 Purrloin;Siniestro;41 50 37 50 37 66
510 Liepard;;64 88 50 88 50 106
511 Pansage;Planta;50 53 48 53 48 64
512 Simisage;;75 98 63 98 63 101
513 Pansear;Fuego;50 53 48 53 48 64
514 Simisear;;75 98 63 98 63 101
515 Panpour;Agua;50 53 48 53 48 64
516 Simipour;;75 98 63 98 63 101
517 Munna;Psíquico;76 25 45 67 55 24
518 Musharna;;116 55 85 107 95 29
519 Pidove;Normal Volador;50 55 50 36 30 43
520 Tranquill;;62 77 62 50 42 65
521 Unfezant;;80 115 80 65 55 93
522 Blitzle;Eléctrico;45 60 32 50 32 76
523 Zebstrika;;75 100 63 80 63 116
524 Roggenrola;Roca;55 75 85 25 25 15
525 Boldore;;70 105 105 50 40 20
526 Gigalith;;85 135 130 60 80 25
527 Woobat;Psíquico Volador;55 45 43 55 43 72
528 Swoobat;;67 57 55 77 55 114
529 Drilbur;Tierra;60 85 40 30 45 68
530 Excadrill;Tierra Acero;110 135 60 50 65 88
531 Audino;Normal;103 60 86 60 86 50
532 Timburr;Lucha;75 80 55 25 35 35
533 Gurdurr;;85 105 85 40 50 40
534 Conkeldurr;;105 140 95 55 65 45
535 Tympole;Agua;50 50 40 50 40 64
536 Palpitoad;Agua Tierra;75 65 55 65 55 69
537 Seismitoad;;105 95 75 85 75 74
538 Throh;Lucha;120 100 85 30 85 45
539 Sawk;;75 125 75 30 75 85
540 Sewaddle;Bicho Planta;45 53 70 40 60 42
541 Swadloon;;55 63 90 50 80 42
542 Leavanny;;75 103 80 70 80 92
543 Venipede;Bicho Veneno;30 45 59 30 39 57
544 Whirlipede;;40 55 99 40 79 47
545 Scolipede;;60 100 89 55 69 112
546 Cottonee;Planta Hada;40 27 60 37 50 66
547 Whimsicott;;60 67 85 77 75 116
548 Petilil;Planta;45 35 50 70 50 30
549 Lilligant;;70 60 75 110 75 90
550 Basculin;Agua;70 92 65 80 55 98
551 Sandile;Tierra Siniestro;50 72 35 35 35 65
552 Krokorok;;60 82 45 45 45 74
553 Krookodile;;95 117 80 65 70 92
554 Darumaka;Fuego;70 90 45 15 45 50
555 Darmanitan;;105 140 55 30 55 95
556 Maractus;Planta;75 86 67 106 67 60
557 Dwebble;Bicho Roca;50 65 85 35 35 55
558 Crustle;;70 105 125 65 75 45
559 Scraggy;Siniestro Lucha;50 75 70 35 70 48
560 Scrafty;;65 90 115 45 115 58
561 Sigilyph;Psíquico Volador;72 58 80 103 80 97
562 Yamask;Fantasma;38 30 85 55 65 30
563 Cofagrigus;;58 50 145 95 105 30
564 Tirtouga;Agua Roca;54 78 103 53 45 22
565 Carracosta;;74 108 133 83 65 32
566 Archen;Roca Volador;55 112 45 74 45 70
567 Archeops;;75 140 65 112 65 110
568 Trubbish;Veneno;50 50 62 40 62 65
569 Garbodor;;80 95 82 60 82 75
570 Zorua;Siniestro;40 65 40 80 40 65
571 Zoroark;;60 105 60 120 60 105
572 Minccino;Normal;55 50 40 40 40 75
573 Cinccino;;75 95 60 65 60 115
574 Gothita;Psíquico;45 30 50 55 65 45
575 Gothorita;;60 45 70 75 85 55
576 Gothitelle;;70 55 95 95 110 65
577 Solosis;;45 30 40 105 50 20
578 Duosion;;65 40 50 125 60 30
579 Reuniclus;;110 65 75 125 85 30
580 Ducklett;Agua Volador;62 44 50 44 50 55
581 Swanna;;75 87 63 87 63 98
582 Vanillite;Hielo;36 50 50 65 60 44
583 Vanillish;;51 65 65 80 75 59
584 Vanilluxe;;71 95 85 110 95 79
585 Deerling;Normal Planta;60 60 50 40 50 75
586 Sawsbuck;;80 100 70 60 70 95
587 Emolga;Eléctrico Volador;55 75 60 75 60 103
588 Karrablast;Bicho;50 75 45 40 45 60
589 Escavalier;Bicho Acero;70 135 105 60 105 20
590 Foongus;Planta Veneno;69 55 45 55 55 15
591 Amoonguss;;114 85 70 85 80 30
592 Frillish;Agua Fantasma;55 40 50 65 85 40
593 Jellicent;;100 60 70 85 105 60
594 Alomomola;Agua;165 75 80 40 45 65
595 Joltik;Bicho Eléctrico;50 47 50 57 50 65
596 Galvantula;;70 77 60 97 60 108
597 Ferroseed;Planta Acero;44 50 91 24 86 10
598 Ferrothorn;;74 94 131 54 116 20
599 Klink;Acero;40 55 70 45 60 30
600 Klang;;60 80 95 70 85 50
601 Klinklang;;60 100 115 70 85 90
602 Tynamo;Eléctrico;35 55 40 45 40 60
603 Eelektrik;;65 85 70 75 70 40
604 Eelektross;;85 115 80 105 80 50
605 Elgyem;Psíquico;55 55 55 85 55 30
606 Beheeyem;;75 75 75 125 95 40
607 Litwick;Fantasma Fuego;50 30 55 65 55 20
608 Lampent;;60 40 60 95 60 55
609 Chandelure;;60 55 90 145 90 80
610 Axew;Dragón;46 87 60 30 40 57
611 Fraxure;;66 117 70 40 50 67
612 Haxorus;;76 147 90 60 70 97
613 Cubchoo;Hielo;55 70 40 60 40 40
614 Beartic;;95 130 80 70 80 50
615 Cryogonal;;80 50 50 95 135 105
616 Shelmet;Bicho;50 40 85 40 65 25
617 Accelgor;;80 70 40 100 60 145
618 Stunfisk;Tierra Eléctrico;109 66 84 81 99 32
619 Mienfoo;Lucha;45 85 50 55 50 65
620 Mienshao;;65 125 60 95 60 105
621 Druddigon;Dragón;77 120 90 60 90 48
622 Golett;Tierra Fantasma;59 74 50 35 50 35
623 Golurk;;89 124 80 55 80 55
624 Pawniard;Siniestro Acero;45 85 70 40 40 60
625 Bisharp;;65 125 100 60 70 70
626 Bouffalant;Normal;95 110 95 40 95 55
627 Rufflet;Normal Volador;70 83 50 37 50 60
628 Braviary;;100 123 75 57 75 80
629 Vullaby;Siniestro Volador;70 55 75 45 65 60
630 Mandibuzz;;110 65 105 55 95 80
631 Heatmor;Fuego;85 97 66 105 66 65
632 Durant;Bicho Acero;58 109 112 48 48 109
633 Deino;Siniestro Dragón;52 65 50 45 50 38
634 Zweilous;;72 85 70 65 70 58
635 Hydreigon;;92 105 90 125 90 98
636 Larvesta;Bicho Fuego;55 85 55 50 55 60
637 Volcarona;;85 60 65 135 105 100
638 Cobalion;Acero Lucha;91 90 129 90 72 108
639 Terrakion;Roca Lucha;91 129 90 72 90 108
640 Virizion;Planta Lucha;91 90 72 90 129 108
641 Tornadus;Volador;79 115 70 125 80 111
642 Thundurus;Eléctrico Volador;79 115 70 125 80 111
643 Reshiram;Dragón Fuego;100 120 100 150 120 90
644 Zekrom;Dragón Eléctrico;100 150 120 120 100 90
645 Landorus;Tierra Volador;89 125 90 115 80 101
646 Kyurem;Dragón Hielo;125 130 90 130 90 95
647 Keldeo;Agua Lucha;91 72 90 129 90 108
648 Meloetta;Normal Psíquico;100 77 77 128 128 90
649 Genesect;Bicho Acero;71 120 95 120 95 99
650 Chespin;Planta;56 61 65 48 45 38
651 Quilladin;;61 78 95 56 58 57
652 Chesnaught;Planta Lucha;88 107 122 74 75 64
653 Fennekin;Fuego;40 45 40 62 60 60
654 Braixen;;59 59 58 90 70 73
655 Delphox;Fuego Psíquico;75 69 72 114 100 104
656 Froakie;Agua;41 56 40 62 44 71
657 Frogadier;;54 63 52 83 56 97
658 Greninja;Agua Siniestro;72 95 67 103 71 122
659 Bunnelby;Normal;38 36 38 32 36 57
660 Diggersby;Normal Tierra;85 56 77 50 77 78
661 Fletchling;Normal Volador;45 50 43 40 38 62
662 Fletchinder;Fuego Volador;62 73 55 56 52 84
663 Talonflame;;78 81 71 74 69 126
664 Scatterbug;Bicho;38 35 40 27 25 35
665 Spewpa;;45 22 60 27 30 29
666 Vivillon;Bicho Volador;80 52 50 90 50 89
667 Litleo;Fuego Normal;62 50 58 73 54 72
668 Pyroar;;86 68 72 109 66 106
669 Flabébé;Hada;44 38 39 61 79 42
670 Floette;;54 45 47 75 98 52
671 Florges;;78 65 68 112 154 75
672 Skiddo;Planta;66 65 48 62 57 52
673 Gogoat;;123 100 62 97 81 68
674 Pancham;Lucha;67 82 62 46 48 43
675 Pangoro;Lucha Siniestro;95 124 78 69 71 58
676 Furfrou;Normal;75 80 60 65 90 102
677 Espurr;Psíquico;62 48 54 63 60 68
678 Meowstic;;74 48 76 83 81 104
679 Honedge;Acero Fantasma;45 80 100 35 37 28
680 Doublade;;59 110 150 45 49 35
681 Aegislash;;60 50 140 50 140 60
682 Spritzee;Hada;78 52 60 63 65 23
683 Aromatisse;;101 72 72 99 89 29
684 Swirlix;;62 48 66 59 57 49
685 Slurpuff;;82 80 86 85 75 72
686 Inkay;Siniestro Psíquico;53 54 53 37 46 45
687 Malamar;;86 92 88 68 75 73
688 Binacle;Roca Agua;42 52 67 39 56 50
689 Barbaracle;;72 105 115 54 86 68
690 Skrelp;Veneno Agua;50 60 60 60 60 30
691 Dragalge;;65 75 90 97 123 44
692 Clauncher;Agua;50 53 62 58 63 44
693 Clawitzer;;71 73 88 120 89 59
694 Helioptile;Eléctrico Normal;44 38 33 61 43 70
695 Heliolisk;;62 55 52 109 94 109
696 Tyrunt;Roca Dragón;58 89 77 45 45 48
697 Tyrantrum;;82 121 119 69 59 71
698 Amaura;Roca Hielo;77 59 50 67 63 46
699 Aurorus;;123 77 72 99 92 58
700 Sylveon;Hada;95 65 65 110 130 60
701 Hawlucha;Lucha Volador;78 92 75 74 63 118
702 Dedenne;Eléctrico Hada;67 58 57 81 67 101
703 Carbink;Roca Hada;50 50 150 50 150 50
704 Goomy;Dragón;45 50 35 55 75 40
705 Sliggoo;;68 75 53 83 113 60
706 Goodra;;90 100 70 110 150 80
707 Klefki;Acero Hada;57 80 91 80 87 75
708 Phantump;Fantasma Planta;43 70 48 50 60 38
709 Trevenant;;85 110 76 65 82 56
710 Pumpkaboo;;49 66 70 44 55 51
711 Gourgeist;;65 90 122 58 75 84
712 Bergmite;Hielo;55 69 85 32 35 28
713 Avalugg;;95 117 184 44 46 28
714 Noibat;Volador Dragón;40 30 35 45 40 55
715 Noivern;;85 70 80 97 80 123
716 Xerneas;Hada;126 131 95 131 98 99
717 Yveltal;Siniestro Volador;126 131 95 131 98 99
718 Zygarde;Dragón Tierra;108 100 121 81 95 95
719 Diancie;Roca Hada;50 100 150 100 150 50
720 Hoopa;Psíquico Fantasma;80 110 60 150 130 70
721 Volcanion;Fuego Agua;80 110 120 130 90 70
722 Rowlet;Planta Volador;68 55 55 50 50 42
723 Dartrix;;78 75 75 70 70 52
724 Decidueye;Planta Fantasma;78 107 75 100 100 70
725 Litten;Fuego;45 65 40 60 40 70
726 Torracat;;65 85 50 80 50 90
727 Incineroar;Fuego Siniestro;95 115 90 80 90 60
728 Popplio;Agua;50 54 54 66 56 40
729 Brionne;;60 69 69 91 81 50
730 Primarina;Agua Hada;80 74 74 126 116 60
731 Pikipek;Normal Volador;35 75 30 30 30 65
732 Trumbeak;;55 85 50 40 50 75
733 Toucannon;;80 120 75 75 75 60
734 Yungoos;Normal;48 70 30 30 30 45
735 Gumshoos;;88 110 60 55 60 45
736 Grubbin;Bicho;47 62 45 55 45 46
737 Charjabug;Bicho Eléctrico;57 82 95 55 75 36
738 Vikavolt;;77 70 90 145 75 43
739 Crabrawler;Lucha;47 82 57 42 47 63
740 Crabominable;Lucha Hielo;97 132 77 62 67 43
741 Oricorio;Fuego Volador;75 70 70 98 70 93
742 Cutiefly;Bicho Hada;40 45 40 55 40 84
743 Ribombee;;60 55 60 95 70 124
744 Rockruff;Roca;45 65 40 30 40 60
745 Lycanroc;;75 115 65 55 65 112
746 Wishiwashi;Agua;45 20 20 25 25 40
747 Mareanie;Veneno Agua;50 53 62 43 52 45
748 Toxapex;;50 63 152 53 142 35
749 Mudbray;Tierra;70 100 70 45 55 45
750 Mudsdale;;100 125 100 55 85 35
751 Dewpider;Agua Bicho;38 40 52 40 72 27
752 Araquanid;;68 70 92 50 132 42
753 Fomantis;Planta;40 55 35 50 35 35
754 Lurantis;;70 105 90 80 90 45
755 Morelull;Planta Hada;40 35 55 65 75 15
756 Shiinotic;;60 45 80 90 100 30
757 Salandit;Veneno Fuego;48 44 40 71 40 77
758 Salazzle;;68 64 60 111 60 117
759 Stufful;Normal Lucha;70 75 50 45 50 50
760 Bewear;;120 125 80 55 60 60
761 Bounsweet;Planta;42 30 38 30 38 32
762 Steenee;;52 40 48 40 48 62
763 Tsareena;;72 120 98 50 98 72
764 Comfey;Hada;51 52 90 82 110 100
765 Oranguru;Normal Psíquico;90 60 80 90 110 60
766 Passimian;Lucha;100 120 90 40 60 80
767 Wimpod;Bicho Agua;25 35 40 20 30 80
768 Golisopod;;75 125 140 60 90 40
769 Sandygast;Fantasma Tierra;55 55 80 70 45 15
770 Palossand;;85 75 110 100 75 35
771 Pyukumuku;Agua;55 60 130 30 130 5
772 Type: Null;Normal;95 95 95 95 95 59
773 Silvally;;95 95 95 95 95 95
774 Minior;Roca Volador;60 60 100 60 100 60
775 Komala;Normal;65 115 65 75 95 65
776 Turtonator;Fuego Dragón;60 78 135 91 85 36
777 Togedemaru;Eléctrico Acero;65 98 63 40 73 96
778 Mimikyu;Fantasma Hada;55 90 80 50 105 96
779 Bruxish;Agua Psíquico;68 105 70 70 70 92
780 Drampa;Normal Dragón;78 60 85 135 91 36
781 Dhelmise;Fantasma Planta;70 131 100 86 90 40
782 Jangmo-o;Dragón;45 55 65 45 45 45
783 Hakamo-o;Dragón Lucha;55 75 90 65 70 65
784 Kommo-o;;75 110 125 100 105 85
785 Tapu Koko;Eléctrico Hada;70 115 85 95 75 130
786 Tapu Lele;Psíquico Hada;70 85 75 130 115 95
787 Tapu Bulu;Planta Hada;70 130 115 85 95 75
788 Tapu Fini;Agua Hada;70 75 115 95 130 85
789 Cosmog;Psíquico;43 29 31 29 31 37
790 Cosmoem;;43 29 131 29 131 37
791 Solgaleo;Psíquico Acero;137 137 107 113 89 97
792 Lunala;Psíquico Fantasma;137 113 89 137 107 97
793 Nihilego;Roca Veneno;109 53 47 127 131 103
794 Buzzwole;Bicho Lucha;107 139 139 53 53 79
795 Pheromosa;;71 137 37 137 37 151
796 Xurkitree;Eléctrico;83 89 71 173 71 83
797 Celesteela;Acero Volador;97 101 103 107 101 61
798 Kartana;Planta Acero;59 181 131 59 31 109
799 Guzzlord;Siniestro Dragón;223 101 53 97 53 43
800 Necrozma;Psíquico;97 107 101 127 89 79
801 Magearna;Acero Hada;80 95 115 130 115 65
802 Marshadow;Lucha Fantasma;90 125 80 90 90 125
803 Poipole;Veneno;67 73 67 73 67 73
804 Naganadel;Veneno Dragón;73 73 73 127 73 121
805 Stakataka;Roca Acero;61 131 211 53 101 13
806 Blacephalon;Fuego Fantasma;53 127 53 151 79 107
807 Zeraora;Eléctrico;88 112 75 102 80 143
808 Meltan;Acero;46 65 65 55 35 34
809 Melmetal;;135 143 143 80 65 34
810 Grookey;Planta;50 65 50 40 40 65
811 Thwackey;;70 85 70 55 60 80
812 Rillaboom;;100 125 90 60 70 85
813 Scorbunny;Fuego;50 71 40 40 40 69
814 Raboot;;65 86 60 55 60 94
815 Cinderace;;80 116 75 65 75 119
816 Sobble;Agua;50 40 40 70 40 70
817 Drizzile;;65 60 55 95 55 90
818 Inteleon;;70 85 65 125 65 120
819 Skwovet;Normal;70 55 55 35 35 25
820 Greedent;;120 95 95 55 75 20
821 Rookidee;Volador;38 47 35 33 35 57
822 Corvisquire;;68 67 55 43 55 77
823 Corviknight;Volador Acero;98 87 105 53 85 67
824 Blipbug;Bicho;25 20 20 25 45 45
825 Dottler;Bicho Psíquico;50 35 80 50 90 30
826 Orbeetle;;60 45 110 80 120 90
827 Nickit;Siniestro;40 28 28 47 52 50
828 Thievul;;70 58 58 87 92 90
829 Gossifleur;Planta;40 40 60 40 60 10
830 Eldegoss;;60 50 90 80 120 60
831 Wooloo;Normal;42 40 55 40 45 48
832 Dubwool;;72 80 100 60 90 88
833 Chewtle;Agua;50 64 50 38 38 44
834 Drednaw;Agua Roca;90 115 90 48 68 74
835 Yamper;Eléctrico;59 45 50 40 50 26
836 Boltund;;69 90 60 90 60 121
837 Rolycoly;Roca;30 40 50 40 50 30
838 Carkol;Roca Fuego;80 60 90 60 70 50
839 Coalossal;;110 80 120 80 90 30
840 Applin;Planta Dragón;40 40 80 40 40 20
841 Flapple;;70 110 80 95 60 70
842 Appletun;;110 85 80 100 80 30
843 Silicobra;Tierra;52 57 75 35 50 46
844 Sandaconda;;72 107 125 65 70 71
845 Cramorant;Volador Agua;70 85 55 85 95 85
846 Arrokuda;Agua;41 63 40 40 30 66
847 Barraskewda;;61 123 60 60 50 136
848 Toxel;Eléctrico Veneno;40 38 35 54 35 40
849 Toxtricity;;75 98 70 114 70 75
850 Sizzlipede;Fuego Bicho;50 65 45 50 50 45
851 Centiskorch;;100 115 65 90 90 65
852 Clobbopus;Lucha;50 68 60 50 50 32
853 Grapploct;;80 118 90 70 80 42
854 Sinistea;Fantasma;40 45 45 74 54 50
855 Polteageist;;60 65 65 134 114 70
856 Hatenna;Psíquico;42 30 45 56 53 39
857 Hattrem;;57 40 65 86 73 49
858 Hatterene;Psíquico Hada;57 90 95 136 103 29
859 Impidimp;Siniestro Hada;45 45 30 55 40 50
860 Morgrem;;65 60 45 75 55 70
861 Grimmsnarl;;95 120 65 95 75 60
862 Obstagoon;Siniestro Normal;93 90 101 60 81 95
863 Perrserker;Acero;70 110 100 50 60 50
864 Cursola;Fantasma;60 95 50 145 130 30
865 Sirfetch'd;Lucha;62 135 95 68 82 65
866 Mr. Rime;Hielo Psíquico;80 85 75 110 100 70
867 Runerigus;Tierra Fantasma;58 95 145 50 105 30
868 Milcery;Hada;45 40 40 50 61 34
869 Alcremie;;65 60 75 110 121 64
870 Falinks;Lucha;65 100 100 70 60 75
871 Pincurchin;Eléctrico;48 101 95 91 85 15
872 Snom;Hielo Bicho;30 25 35 45 30 20
873 Frosmoth;;70 65 60 125 90 65
874 Stonjourner;Roca;100 125 135 20 20 70
875 Eiscue;Hielo;75 80 110 65 90 50
876 Indeedee;Psíquico Normal;60 65 55 105 95 95
877 Morpeko;Eléctrico Siniestro;58 95 58 70 58 97
878 Cufant;Acero;72 80 49 40 49 40
879 Copperajah;;122 130 69 80 69 30
880 Dracozolt;Eléctrico Dragón;90 100 90 80 70 75
881 Arctozolt;Eléctrico Hielo;90 100 90 90 80 55
882 Dracovish;Agua Dragón;90 90 100 70 80 75
883 Arctovish;Agua Hielo;90 90 100 80 90 55
884 Duraludon;Acero Dragón;70 95 115 120 50 85
885 Dreepy;Dragón Fantasma;28 60 30 40 30 82
886 Drakloak;;68 80 50 60 50 102
887 Dragapult;;88 120 75 100 75 142
888 Zacian;Hada;92 120 115 80 115 138
889 Zamazenta;Lucha;92 120 115 80 115 138
890 Eternatus;Veneno Dragón;140 85 95 145 95 130
891 Kubfu;Lucha;60 90 60 53 50 72
892 Urshifu;Lucha Siniestro;100 130 100 63 60 97
893 Zarude;Siniestro Planta;105 120 105 70 95 105
894 Regieleki;Eléctrico;80 100 50 100 50 200
895 Regidrago;Dragón;200 100 50 100 50 80
896 Glastrier;Hielo;100 145 130 65 110 30
897 Spectrier;Fantasma;100 65 60 145 80 130
898 Calyrex;Psíquico Planta;100 80 80 80 80 80
899 Wyrdeer;Normal Psíquico;103 105 72 105 75 65
900 Kleavor;Bicho Roca;70 135 95 45 70 85
901 Ursaluna;Tierra Normal;130 140 105 45 80 50
902 Basculegion;Agua Fantasma;120 112 65 80 75 78
903 Sneasler;Lucha Veneno;80 130 60 40 80 120
904 Overqwil;Siniestro Veneno;85 115 95 65 65 85
905 Enamorus;Hada Volador;74 115 70 135 80 106
906 Sprigatito;Planta;40 61 54 45 45 65
907 Floragato;;61 80 63 60 63 83
908 Meowscarada;Planta Siniestro;76 110 70 81 70 123
909 Fuecoco;Fuego;67 45 59 63 40 36
910 Crocalor;;81 55 78 90 58 49
911 Skeledirge;Fuego Fantasma;104 75 100 110 75 66
912 Quaxly;Agua;55 65 45 50 45 50
913 Quaxwell;;70 85 65 65 60 65
914 Quaquaval;Agua Lucha;85 120 80 85 75 85
915 Lechonk;Normal;54 45 40 35 45 35
916 Oinkologne;;110 100 75 59 80 65
917 Tarountula;Bicho;35 41 45 29 40 20
918 Spidops;;60 79 92 52 86 35
919 Nymble;;33 46 40 21 25 45
920 Lokix;Bicho Siniestro;71 102 78 52 55 92
921 Pawmi;Eléctrico;45 50 20 40 25 60
922 Pawmo;Eléctrico Lucha;60 75 40 50 40 85
923 Pawmot;;70 115 70 70 60 105
924 Tandemaus;Normal;50 50 45 40 45 75
925 Maushold;;74 75 70 65 75 111
926 Fidough;Hada;37 55 70 30 55 65
927 Dachsbun;;57 80 115 50 80 95
928 Smoliv;Planta Normal;41 35 45 58 51 30
929 Dolliv;;52 53 60 78 78 33
930 Arboliva;;78 69 90 125 109 39
931 Squawkabilly;Normal Volador;82 96 51 45 51 92
932 Nacli;Roca;55 55 75 35 35 25
933 Naclstack;;60 60 100 35 65 35
934 Garganacl;;100 100 130 45 90 35
935 Charcadet;Fuego;40 50 40 73 40 35
936 Armarouge;Fuego Psíquico;85 60 100 125 80 75
937 Ceruledge;Fuego Fantasma;75 125 80 60 100 85
938 Tadbulb;Eléctrico;61 31 41 59 35 45
939 Bellibolt;;109 64 91 103 83 45
940 Wattrel;Eléctrico Volador;40 40 35 55 40 70
941 Kilowattrel;;70 70 60 105 60 125
942 Maschiff;Siniestro;60 78 60 40 51 51
943 Mabosstiff;;80 120 90 60 70 85
944 Shroodle;Veneno Normal;40 65 35 40 35 75
945 Grafaiai;;63 95 65 80 72 110
946 Bramblin;Planta Fantasma;40 65 30 45 35 60
947 Brambleghast;;55 115 70 80 70 90
948 Toedscool;Tierra Planta;40 40 35 50 100 70
949 Toedscruel;;80 70 65 80 120 100
950 Klawf;Roca;70 100 115 35 55 75
951 Capsakid;Planta;50 62 40 62 40 50
952 Scovillain;Planta Fuego;65 108 65 108 65 75
953 Rellor;Bicho;41 50 60 31 58 30
954 Rabsca;Bicho Psíquico;75 50 85 115 100 45
955 Flittle;Psíquico;30 35 30 55 30 85
956 Espathra;;95 60 60 101 60 105
957 Tinkatink;Hada Acero;50 45 45 35 64 58
958 Tinkatuff;;65 55 55 45 82 78
959 Tinkaton;;85 75 77 70 105 94
960 Wiglett;Agua;10 55 25 35 25 95
961 Wugtrio;;35 100 50 50 70 120
962 Bombirdier;Volador Siniestro;70 103 85 60 85 82
963 Finizen;Agua;70 45 40 45 40 75
964 Palafin;;100 70 72 53 62 100
965 Varoom;Acero Veneno;45 70 63 30 45 47
966 Revavroom;;80 119 90 54 67 90
967 Cyclizar;Dragón Normal;70 95 65 85 65 121
968 Orthworm;Acero;70 85 145 60 55 65
969 Glimmet;Roca Veneno;48 35 42 105 60 60
970 Glimmora;;83 55 90 130 81 86
971 Greavard;Fantasma;50 61 60 30 55 34
972 Houndstone;;72 101 100 50 97 68
973 Flamigo;Volador Lucha;82 115 74 75 64 90
974 Cetoddle;Hielo;108 68 45 30 40 43
975 Cetitan;;170 113 65 45 55 73
976 Veluza;Agua Psíquico;90 102 73 78 65 70
977 Dondozo;Agua;150 100 115 65 65 35
978 Tatsugiri;Dragón Agua;68 50 60 120 95 82
979 Annihilape;Lucha Fantasma;110 115 80 50 90 90
980 Clodsire;Veneno Tierra;130 75 60 45 100 20
981 Farigiraf;Normal Psíquico;120 90 70 110 70 60
982 Dudunsparce;Normal;125 100 80 85 75 55
983 Kingambit;Siniestro Acero;100 135 120 60 85 50
984 Great Tusk;Tierra Lucha;115 131 131 53 53 87
985 Scream Tail;Hada Psíquico;115 65 99 65 115 111
986 Brute Bonnet;Planta Siniestro;111 127 99 79 99 55
987 Flutter Mane;Fantasma Hada;55 55 55 135 135 135
988 Slither Wing;Bicho Lucha;85 135 79 85 105 81
989 Sandy Shocks;Eléctrico Tierra;85 81 97 121 85 101
990 Iron Treads;Tierra Acero;90 112 120 72 70 106
991 Iron Bundle;Hielo Agua;56 80 114 124 60 136
992 Iron Hands;Lucha Eléctrico;154 140 108 50 68 50
993 Iron Jugulis;Siniestro Volador;94 80 86 122 80 108
994 Iron Moth;Fuego Veneno;80 70 60 140 110 110
995 Iron Thorns;Roca Eléctrico;100 134 110 70 84 72
996 Frigibax;Dragón Hielo;65 75 45 35 45 55
997 Arctibax;;90 95 66 45 65 62
998 Baxcalibur;;115 145 92 75 86 87
999 Gimmighoul;Fantasma;45 30 70 75 70 10
1000 Gholdengo;Acero Fantasma;87 60 95 133 91 84
1001 Wo-Chien;Siniestro Planta;85 85 100 95 135 70
1002 Chien-Pao;Siniestro Hielo;80 120 80 90 65 135
1003 Ting-Lu;Siniestro Tierra;155 110 125 55 80 45
1004 Chi-Yu;Siniestro Fuego;55 80 80 135 120 100
1005 Roaring Moon;Dragón Siniestro;105 139 71 55 101 119
1006 Iron Valiant;Hada Lucha;74 130 90 120 60 116
1007 Koraidon;Lucha Dragón;100 135 115 85 100 135
1008 Miraidon;Eléctrico Dragón;100 85 100 135 115 135
1009 Walking Wake;Agua Dragón;99 83 91 125 83 109
1010 Iron Leaves;Planta Psíquico;90 130 88 70 108 104
1011 Dipplin;Planta Dragón;80 80 110 95 80 40
1012 Poltchageist;Planta Fantasma;40 45 45 74 54 50
1013 Sinistcha;;71 60 106 121 80 70
1014 Okidogi;Veneno Lucha;88 128 115 58 86 80
1015 Munkidori;Veneno Psíquico;88 75 66 130 90 106
1016 Fezandipiti;Veneno Hada;88 91 82 70 125 99
1017 Ogerpon;Planta;80 120 84 60 96 110
1018 Archaludon;Acero Dragón;90 105 130 125 65 85
1019 Hydrapple;Planta Dragón;106 80 110 120 80 44
1020 Gouging Fire;Fuego Dragón;105 115 121 65 93 91
1021 Raging Bolt;Eléctrico Dragón;125 73 91 137 89 75
1022 Iron Boulder;Roca Psíquico;90 120 80 68 108 124
1023 Iron Crown;Acero Psíquico;90 72 100 122 108 98
1024 Terapagos;Normal;90 65 85 65 85 60
1025 Pecharunt;Veneno Fantasma;88 88 160 88 88 88
`

let tiposAnteriores: Tipo[] = ['Normal']

export const POKEDEX: Record<number, Especie> = Object.fromEntries(
    TABLA.trim().split('\n').map(linea => {
        const [cabecera, tipos, stats] = linea.split(';')
        const corte = cabecera.indexOf(' ')
        const id = Number(cabecera.slice(0, corte))
        if (tipos) tiposAnteriores = tipos.split(' ') as Tipo[]
        const especie: Especie = {
            n: cabecera.slice(corte + 1),
            t: [...tiposAnteriores],
            b: stats.trim().split(' ').map(Number) as EstadBase,
            m: ['tackle', 'scratch', 'growl', 'tail-whip'],
        }
        return [id, especie]
    }),
)

const ATAQUES_TIPO: Record<Tipo, [string, string]> = {
    Normal: ['body-slam', 'hyper-voice'], Planta: ['seed-bomb', 'energy-ball'], Fuego: ['flare-blitz', 'flamethrower'],
    Agua: ['waterfall', 'surf'], Hielo: ['icicle-crash', 'ice-beam'], Eléctrico: ['wild-charge', 'thunderbolt'],
    Lucha: ['close-combat', 'focus-blast'], Veneno: ['poison-jab', 'sludge-bomb'], Tierra: ['earthquake', 'earth-power'],
    Volador: ['brave-bird', 'air-slash'], Psíquico: ['zen-headbutt', 'psychic'], Bicho: ['x-scissor', 'bug-buzz'],
    Roca: ['stone-edge', 'power-gem'], Fantasma: ['shadow-claw', 'shadow-ball'], Dragón: ['dragon-claw', 'dragon-pulse'],
    Siniestro: ['crunch', 'dark-pulse'], Acero: ['iron-head', 'flash-cannon'], Hada: ['play-rough', 'moonblast'],
}

export function movimientosPorDefecto(e: Especie): string[] {
    const f = e.b[1] >= e.b[3] ? 0 : 1
    const [a, b] = e.t
    const lista = [ATAQUES_TIPO[a][f], ATAQUES_TIPO[b ?? a][b ? f : 1 - f], f ? 'swift' : 'body-slam', f ? 'nasty-plot' : 'swords-dance', 'quick-attack', 'tackle']
    return [...new Set(lista)].slice(0, 4)
}

const ESPECIE_BASE: Especie = { n: '', t: ['Normal'], b: [50, 50, 50, 50, 50, 50], m: ['tackle', 'scratch', 'growl', 'tail-whip'] }

export const especieDe = (id: number): Especie => POKEDEX[id] ?? { ...ESPECIE_BASE, n: `#${id}` }
