"""
Script para cargar productos de prueba en la BD.
Ejecutar: python seed_products.py
"""

from apofis_webpay_backend.database import engine, Base, SessionLocal
from apofis_webpay_backend.models import Product

# Crear tablas
Base.metadata.create_all(bind=engine)

# Productos de prueba (deben coincidir con los del demo frontend)
PRODUCTS = [
    {"sku": "PROD-A", "name": "Producto A", "price": 3000},
    {"sku": "PROD-B", "name": "Producto B", "price": 1500},
    {"sku": "PROD-C", "name": "Producto C", "price": 2000},
    {"sku": "PROD-D", "name": "Producto D", "price": 1000},
    {"sku": "PROD-E", "name": "Producto E", "price": 1500},
    {"sku": "PROD-F", "name": "Producto F", "price": 1500},
    {"sku": "PROD-G", "name": "Producto G", "price": 500},
]


def seed():
    db = SessionLocal()
    try:
        for p in PRODUCTS:
            existing = db.query(Product).filter(Product.sku == p["sku"]).first()
            if existing:
                print(f"  SKU {p['sku']} ya existe, actualizando precio...")
                existing.price = p["price"]
                existing.name = p["name"]
                existing.active = True
            else:
                db.add(Product(**p))
                print(f"  SKU {p['sku']} creado: {p['name']} = ${p['price']:,.0f}")
        db.commit()
        print(f"\n{len(PRODUCTS)} productos cargados correctamente.")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
