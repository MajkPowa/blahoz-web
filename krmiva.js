// Ceník. Stejný soubor čte web i odesílání objednávek, stačí ho upravit na jednom místě.
// hmotnost, velikost a kusu jsou text, třeba "15–20 g" nebo "10". Cena je číslo v Kč za jedno balení, třeba 129 nebo 129.50.
// Co zůstane prázdné ("" nebo null), to web zákazníkovi neukáže a doplníte to v odpovědi na objednávku.
// Když do dostupnosti napíšete "vyprodáno", položka nepůjde objednat. Hodnoty "id" neměňte.
window.KRMIVA = {
  "mysi": [
    { "id": "mysi-holata", "nazev": "Myší holata", "hmotnost": "", "kusu": "", "cena": null, "dostupnost": "" },
    { "id": "mysi-dalsi", "nazev": "Další velikosti myší", "hmotnost": "", "kusu": "", "cena": null, "dostupnost": "" },
    { "id": "mysi-dospele", "nazev": "Dospělé myši", "hmotnost": "", "kusu": "", "cena": null, "dostupnost": "" }
  ],
  "potkani": [
    { "id": "potkani-mensi", "nazev": "Menší potkani", "hmotnost": "", "kusu": "", "cena": null, "dostupnost": "" },
    { "id": "potkani-stredni", "nazev": "Střední potkani", "hmotnost": "", "kusu": "", "cena": null, "dostupnost": "" },
    { "id": "potkani-vetsi", "nazev": "Větší potkani", "hmotnost": "", "kusu": "", "cena": null, "dostupnost": "" }
  ],
  "hmyz": [
    { "id": "cvrcci", "nazev": "Cvrčci", "velikost": "", "kusu": "", "cena": null, "dostupnost": "" },
    { "id": "sarancata", "nazev": "Sarančata", "velikost": "", "kusu": "", "cena": null, "dostupnost": "" }
  ]
};
