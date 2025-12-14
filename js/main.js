import { personIcon } from "./constants.js";
import { getIcon, getStatus } from "./helpers.js";
import { ui } from "./ui.js";

window.navigator.geolocation.getCurrentPosition(
  (e) => {
    loadMap([e.coords.latitude, e.coords.longitude], "Mevcut Konum");
  },
  (e) => {
    loadMap([39.928115, 32.846715], "Varsayılan Konum");
  }
);

//! global değişkenler
let clickedcords;
let notes = JSON.parse(localStorage.getItem("notes")) || [];
let layer;
let map;
/* Map kurulumu */

function loadMap(currentPosition, msg) {
   map = L.map("map", {
    zoomControl: false,
  }).setView(currentPosition, 11);
  //haritanın ekranda render edilmesini sağlar
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution:
      '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(map);
  //ekrana basılacak işaretlerin listeleneceği bir katman oluştur

  layer = L.layerGroup().addTo(map);

  // Zoom butonlarını ekranın sağ aşağısına taşı
  L.control
    .zoom({
      position: "bottomright",
    })
    .addTo(map);

  // imleç ekle
  L.marker(currentPosition, { icon: personIcon })
    .addTo(map)
    .bindPopup(`<div style="font-size: 1.2rem;">${msg}</div>`);

  //haritaya tıklanma olayı gerçekleşince
  map.on("click", onMapClick);

  //!  icon haritaya yerleştirme fonksiyonu
  renderMarker();
  renderNotes();
}

// Harita tıklanma olayını izle

function onMapClick(e) {
  //tıklanılma  olayı
  clickedcords = [e.latlng.lat, e.latlng.lng];
  ui.aside.classList.add("add");
}

//iptal butonuna tıklayınca aside'ı tekrar eski haline çeviren fonksiyon

ui.cancelBtn.addEventListener("click", () => {
  //form  iptal edildiğinde required özellikleri tanımlanan elemanlar hata veriyor. bu yüzde formu kaldırmadan önce bu özellikleri kaldıracağız
  ui.input[0].required=false;
  ui.input[1].required=false;
  //aside a eklenen add classını kaldır
  ui.aside.classList.remove("add");
});

//formun gönderilme olayını izle
ui.form.addEventListener("submit", (e) => {
  // sayfa yenilenmeyi engelle
  e.preventDefault();

  //formun içindeki verilere eriştik
  const title = e.target[0].value;
  const date = e.target[1].value;
  const status = e.target[2].value;
  // bir not objesi oluşturmak
  const newNote = {
    id: new Date().getTime(),
    title,
    date,
    status,
    coords: clickedcords,
  };

  //notlar dizisini yeni notu ekler
  notes.unshift(newNote);
  
  //localstorage güncelle

  //localstorage a ilgili elemanı ekle
  localStorage.setItem("notes", JSON.stringify(notes));

  //aside ı eski haline çevir
  ui.aside.classList.remove("add");

  //formun içeriğini temizle
  e.target.reset();
  renderMarker();

  renderNotes();
});

function renderMarker() {
  //haritadaki markerları temizle

  layer.clearLayers();
  //notlar içindeki her bir öğe için bir işaretçi ekle const icon = getIcon(item.status);
  notes.map((note) => {
    const titleSize = note.title;
    const icon = getIcon(note.status);
    L.marker(note.coords, { icon }).addTo(layer).bindPopup(`<div class="popup-tittle">${note.title}</div>`);
  });
}
//! notları render eden fonksiyon
function renderNotes() {
  const noteCards = notes
    .map((note) => {
      //tarih verisini istenilen formatta düzenlendi.
      const date = new Date(note.date).toLocaleString("tr", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      });

      const status = getStatus(note.status);

      return `
    <li>
            <div>
                <p>${note.title}</p>
                <p> ${date}</p>
                <p>${status}</p>
            </div>
            <div class="icons">
                <i data-id = '${note.id}' class="bi bi-airplane-engines-fill" id="fly"></i>
                <i data-id = '${note.id}' class="bi bi-trash-fill"  id="delete"></i>
            </div>
        </li> 
 `;
    })
    .join("");
  //oluşturulan kart elemanlarını ekrana html kısmına ekle
  ui.ul.innerHTML = noteCards;

  //delete iconlarına tıklanınca silme işlemş gerçekleştir
  document.querySelectorAll("#delete").forEach((btn) => {
    btn.addEventListener("click", () =>{ 
    const id = btn.dataset.id;
    deleteNote(id);
  });
   });

  //fly iconlarına tıklayınca o nota focusla
  document.querySelectorAll("li #fly").forEach((btn) => {
    btn.addEventListener("click", () => {
     const id = btn.dataset.id;
     flyToLocation(id);
    });
  });


}

//! silme fonksiyonu
function deleteNote(id) {
  // kullanıcıdan silme işlemi için onay al
  const res = confirm("Not silme işlemini onaylıyor musunuz?");
  // eğer silme işlemi onaylanırsa
  if (res) {
    //idsi bilinen elemanı notes dizisinden kaldır
    notes = notes.filter((note) => note.id !== parseInt(id));
    //localstorageı güncelle
    localStorage.setItem("notes", JSON.stringify(notes));
    //güncel notları render et
    renderNotes();
    //güncel iconları render et
    renderMarker();
  }
}

//!haritadaki ilgili  nota hareket etmeyi sağlayan fonksiyon
function flyToLocation(id){
  //idsi bilinen elemanı notes dizisi içerisinde bul
  const note = notes.find((note) => note.id === parseInt(id));
  // bulunan  notun kordinatlarına uç
  map.flyTo(note.coords, 15);
}


//! arrow iconuna tıklanınca çalışacak fonksiyon

ui.arrow.addEventListener("click", ()=>{
  ui.aside.classList.toggle("hide")
})