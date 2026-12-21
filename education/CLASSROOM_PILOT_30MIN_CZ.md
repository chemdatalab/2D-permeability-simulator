# 30minutový pilotní scénář do výuky (CZ): 2D-Permeability-Simulator

> **Licence:** Creative Commons Attribution 4.0 International (CC BY 4.0) — viz [education/LICENSE](LICENSE)  
> **Odkaz pro studenty:** `https://chemdatalab.github.io/2D-permeability-simulator/?lang=cz` (bez instalace a přihlášení, běží přímo v prohlížeči rovnou v češtině a v přehledném režimu *Výuka / Classroom*)  
> **Cílová skupina:** Biofyzika, fyzikální chemie, biofarmacie, farmakokinetika (přednáška / seminář / cvičení)

---

## 1. Časový harmonogram (30 minut)

| Čas | Blok | Aktivita |
| :---: | :--- | :--- |
| **0–3 min** | **Pre-check** | Anonymní 4otázkový konceptuální minitest (QR kód / papír / Forms) před otevřením simulátoru. |
| **3–13 min** | **Fáze 1: $K$ vs. $D$ & koncentrační skok** | Studenti ve dvojicích otevřou simulátor: (a) kliknou na horní odkaz **🔬 Začít minisimulátory K a D ↓** a porovnají *Minisimulátor 1* ($K / \log_{10} K$) a *Minisimulátor 2* ($D$ – voda vs. olej vs. lipidové jádro); (b) v horním menu vyberou **Úloha 2a (POPC, Nekonečné zředění)**, přepnou 1D graf mezi **`Graf: C(x)`** a **`Graf: u(x) = C/K`** (spojitá škálovaná koncentrace svázaná s chemickým potenciálem!), poté přepnou na **Úloha 2b (DPPC Gel)** pro porovnání $P_{\text{eff}}$ a $\tau_{\text{lag}}$ (~14× delší). |
| **13–23 min** | **Fáze 2: Krystalizace a ion trapping** | V horním menu vyberou 1 klikem **Úloha 3: BCS II přesycení a cake layer (Karbamazepin)** ($C_{A0} = 3{,}0\text{ mM}$, $S_{0,A} = 1{,}0\text{ mM}$, $k_{\text{cryst}} = 4{,}0\text{ ms}^{-1}$, $r_{\text{cake}} = 0{,}80$) pro sledování krystalků, **`⚠️ Cake vrstva`** a zploštění $C_{\text{rec}}(t)$ oproti **`Analytika`**; poté přepnou na **Úloha 5b: GI ion trapping (Žaludek pH 2,0 → Krev pH 7,4)** a porovnají kyselý Ibuprofen (hromadí se v krvi) s bazickým Lidocainem (zablokován v žaludku). |
| **23–28 min** | **Post-check + zpětná vazba** | Stejné 4 konceptuální otázky jako na začátku + 3 krátké otázky ke srozumitelnosti nástroje. |
| **28–30 min** | **Krátké shrnutí vyučujícího** | Společné vysvětlení kontinuity chemického potenciálu a škálované koncentrace ($u = C/K$, $\mu = \mu^\circ_{\text{voda}} + RT \ln u$) a omezení 1D předpokladu nekonečného zředění. |

---

## 1b. Informovaný souhlas (úvod QR / online formuláře)

*Vložte jako povinný úvodní text před první otázku formuláře (např. na QR kódu umístěném na chodbě před učebnou/zkušebnou nebo v běžném semináři):*

> **Informace pro účastníky a dobrovolný souhlas**  
> Tento krátký dotazník a konceptuální minitest slouží k vyhodnocení otevřeného výukového simulátoru **2D-Permeability-Simulator** (`https://chemdatalab.github.io/2D-permeability-simulator/`).
> - Účast je **zcela dobrovolná a 100% anonymní** – nesbíráme jméno, e-mail, UČO ani IP adresu.
> - Účast ani případné odmítnutí nemají **žádný vliv na hodnocení, zkoušku ani průběh předmětu**; vyučující/zkoušející nemá přehled o tom, kdo se zapojil, a odpovědi jsou zpracovávány až **po zapsání konečných známek**.
> - Formulář můžete kdykoli bez udání důvodu opustit.
> - Agregované, plně anonymizované výsledky mohou být využity pro zlepšení výuky a publikovány v odborném článku (např. *Journal of Chemical Education*, ACS).
> - Kontakt na řešitele: **prof. RNDr. Karel Berka, Ph.D.** (`karel.berka@upol.cz`), Katedra fyzikální chemie, PřF UP v Olomouci.

- [ ] **Souhlasím** s dobrovolnou účastí a anonymním využitím svých odpovědí pro vyhodnocení výuky a odbornou publikaci. *(Povinné pole před vstupem k otázkám)*

---

## 2. Anonymní Pre-check / Post-check (identické otázky před a po)

*(Tip: Při sběru přes QR kód na chodbě nebo Forms/Mentimeter ponechte jen dobrovolný anonymní párovací kód zvolený studentem — bez jakýchkoli osobních údajů — nebo srovnejte celkové procento správných odpovědí skupiny před a po.)*

1. **Pokud je uvnitř lipidové membrány lokálně vyšší koncentrace lipofilní látky než v původní donorové vodné komoře, znamená to, že:**
   - [ ] Látka začne téct zpět z membrány do donorové komory, protože vždy směřuje po spádu lokální koncentrace.
   - [ ] Látka dál proniká do cílové komory, protože tok řídí spojitý spád chemického potenciálu napříč rozhraním.
   - [ ] Transport se přesně na fázovém rozhraní zastaví, dokud se koncentrace na obou stranách nevyrovnají.
   - [ ] Nevím.

2. **Porovnáme dvě stejně velké molekuly s rozdílnou lipofilitou ($K = 15$ vs. $K = 0{,}5$). Jak se změní jejich pohyb uvnitř hydrofobního jádra lipidové dvojvrstvy?**
   - [ ] Lipofilnější molekula se v jádru pohybuje znatelně rychleji, protože vyšší $K$ přímo zvyšuje difuzivitu $D_{\text{mem}}$.
   - [ ] Lipofilnější molekula snadněji vstoupí do lipidové fáze, ale samotnou rychlost pohybu brzdí viskozita jádra.
   - [ ] Hydrofilnější molekula difunduje jádrem mnohem rychleji, protože ji lipidové řetězce vytlačují k cílové komoře.
   - [ ] Nevím.

3. **U těžko rozpustného léčiva překročíme v donorové komoře jeho rozpustnost ($C_0 > C_{\text{sat}}$) a poté počáteční dávku ještě zdvojnásobíme. Jak se změní ustálený tok přes membránu?**
   - [ ] Ustálený tok se přibližně zdvojnásobí, protože rychlost pasivní difuze roste úměrně celkové přidané dávce.
   - [ ] Tok se nezdvojnásobí, protože přebytek vykrystalizuje u rozhraní, volná koncentrace zůstane u $C_{\text{sat}}$ a roste odpor.
   - [ ] Tok klesne okamžitě na nulu, protože jakmile roztok dosáhne nasycení, pasivní prostup membránou zcela ustane.
   - [ ] Nevím.

4. **Slabě kyselé léčivo ($\text{p}K_a \approx 4{,}5$) je v kyselém žaludku ($\text{pH} = 2{,}0$) odděleném lipidovou membránou od krve ($\text{pH} = 7{,}4$). Jak se v rovnováze rozloží při pasivní difuzi neionizované formy?**
   - [ ] V kyselém žaludku se léčivo plně nabije, a proto zůstane převážně zachycené na straně žaludku bez průniku.
   - [ ] Neionizovaná forma přejde ze žaludku do krve, kde se při $\text{pH} = 7{,}4$ ionizuje a hromadí na straně s vyšším pH.
   - [ ] Celková koncentrace v žaludku a v krvi se v rovnováze vyrovná na stejnou hodnotu nezávisle na rozdílu pH.
   - [ ] Nevím.

---

## 3. Klíč pro vyučujícího (stručný)

- **Q1:** Správná je druhá možnost. Na rovnovážném rozhraní platí $\mu_{\text{water}} = \mu_{\text{membrane}}$ ($u_{\text{water}} = u_{\text{membrane}}$), takže při $K > 1$ je $C_{\text{mem}} = K \cdot C_{\text{water}}$ bez porušení Fickova zákona ($\mathbf{J} = -\hat{D}\nabla u$).
- **Q2:** Správná je druhá možnost. *Minisimulátor 1* ukazuje termodynamické rozdělení ($K$), *Minisimulátor 2* ukazuje kinetické zpomalení Brownova pohybu v hustém hydrofobním jádru lipidových řetězců oproti vodě ($D_{\text{mem}} \ll D_{\text{wat}}$).
- **Q3:** Správná je druhá možnost („spring-and-parachute“ efekt + *cake layer resistance* $P_{\text{eff}} = P_0 / [1 + r_{\text{cake}}\bar{C}_{\text{precip}}]$).
- **Q4:** Správná je druhá možnost (zákon Shore–Brodie–Hogben / *ion trapping*: neutrální forma volně difunduje přes lipidovou membránu a celková koncentrace se hromadí na straně, kde je látka více ionizovaná).

---

## 4. Krátká anonymní zpětná vazba studentů (na konec hodiny)

1. Simulátor mi pomohl lépe si představit rozdíl mezi rozdělovacím koeficientem ($K$ / $`\log D(\text{pH})`$), difuzí $D$ a vlivem krystalizace:  
   `(1 – vůbec)   [ ] 1   [ ] 2   [ ] 3   [ ] 4   [ ] 5   (5 – výrazně)`
2. *Ovládání aplikace a pokyny byly srozumitelné bez nutnosti další technické pomoci:*  
   `(1 – vůbec)   [ ] 1   [ ] 2   [ ] 3   [ ] 4   [ ] 5   (5 – zcela)`
3. *Co bylo nejužitečnější a co byste v aplikaci nebo zadání upravil(a)?*  
   `__________________________________________________________________________`

---

## 5. Záznam vyučujícího (podklad pro vyhodnocení výuky v publikaci)

- **Datum / předmět / ročník:** `____________________`
- **Počet studentů ($N$):** `____` | **Zařízení a prohlížeče (problémy?):** `____________________`
- **Výsledky Pre → Post (% správně):** Q1: `___% → ___%` | Q2: `___% → ___%` | Q3: `___% → ___%` | Q4: `___% → ___%`
- **Průměrná zpětná vazba (1–5):** Porozumění: `____` | Srozumitelnost UI: `____`
- **Pozorované zádrhely a provedené úpravy v UI/pracovním listu:**  
  `__________________________________________________________________________`
