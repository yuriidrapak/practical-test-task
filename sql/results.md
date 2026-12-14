# SQL results

Executed on 14 December 2026 in the [W3Schools SQL Try-It editor](https://www.w3schools.com/sql/trysql.asp?filename=trysql_select_all). Both statements are in [queries.sql](queries.sql); run them separately.

The playground contained 91 customers, 196 orders, 518 order details, 77 products and 3 shippers. These are the complete results from that dataset. Total values are displayed to two decimal places.

## 1. Customers who used United Package

**45 customers, 74 United Package orders.** Each customer appears once. OrderCount counts only orders shipped by United Package. TotalValue adds quantity multiplied by product price for those orders. Rows are sorted by TotalValue, highest first.

| CustomerName                 | Country     | OrderCount | TotalValue |
| ---------------------------- | ----------- | ---------: | ---------: |
| Mère Paillarde               | Canada      |          4 |   22013.90 |
| Queen Cozinha                | Brazil      |          1 |   15353.60 |
| Split Rail Beer & Ale        | USA         |          5 |   10935.22 |
| QUICK-Stop                   | Germany     |          4 |    9458.80 |
| Hungry Owl All-Night Grocers | Ireland     |          3 |    9277.50 |
| Suprêmes délices             | Belgium     |          2 |    8051.30 |
| Ernst Handel                 | Austria     |          3 |    7933.55 |
| Save-a-lot Markets           | USA         |          1 |    7246.01 |
| Rattlesnake Canyon Grocery   | USA         |          3 |    7090.70 |
| Bottom-Dollar Marketse       | Canada      |          2 |    5447.00 |
| Die Wandernde Kuh            | Germany     |          4 |    4841.90 |
| Blondel père et fils         | France      |          2 |    4539.50 |
| La maison d'Asie             | France      |          3 |    4147.75 |
| Hanari Carnes                | Brazil      |          2 |    4073.25 |
| White Clover Markets         | USA         |          1 |    3570.00 |
| Frankenversand               | Germany     |          1 |    2876.00 |
| Richter Supermarkt           | Switzerland |          1 |    2760.00 |
| Chop-suey Chinese            | Switzerland |          2 |    2249.00 |
| Old World Delicatessen       | USA         |          1 |    2195.00 |
| Berglunds snabbköp           | Sweden      |          1 |    1862.40 |
| Tradição Hipermercados       | Brazil      |          1 |    1620.00 |
| Godos Cocina Típica          | Spain       |          1 |    1555.00 |
| Ottilies Käseladen           | Germany     |          1 |    1492.50 |
| Santé Gourmet                | Norway      |          1 |    1323.60 |
| Que Delícia                  | Brazil      |          2 |    1252.80 |
| Bólido Comidas preparadas    | Spain       |          1 |    1227.50 |
| Tortuga Restaurante          | Mexico      |          1 |    1193.00 |
| Island Trading               | UK          |          3 |    1127.00 |
| Piccolo und mehr             | Austria     |          1 |     813.75 |
| Consolidated Holdings        | UK          |          1 |     790.00 |
| Magazzini Alimentari Riuniti | Italy       |          1 |     760.00 |
| Toms Spezialitäten           | Germany     |          1 |     710.50 |
| Wellington Importadora       | Brazil      |          1 |     648.00 |
| Lehmanns Marktstand          | Germany     |          1 |     585.00 |
| Lonesome Pine Restaurant     | USA         |          1 |     530.50 |
| Antonio Moreno Taquería      | Mexico      |          1 |     504.00 |
| Wartian Herkku               | Finland     |          1 |     465.00 |
| Folk och fä HB               | Sweden      |          1 |     450.00 |
| Ricardo Adocicados           | Brazil      |          1 |     438.00 |
| Hungry Coyote Import Store   | USA         |          1 |     423.25 |
| The Big Cheese               | USA         |          1 |     421.00 |
| Princesa Isabel Vinhoss      | Portugal    |          1 |     396.00 |
| Victuailles en stock         | France      |          1 |     181.00 |
| Galería del gastrónomo       | Spain       |          1 |     170.25 |
| Vins et alcools Chevalier    | France      |          1 |     152.00 |

## 2. Customers who ordered but never used United Package

**29 customers.** Each has at least one order and no orders shipped by United Package. Customers who used United Package and another shipper are excluded. Rows are sorted by customer name.

| CustomerName                       | Country   |
| ---------------------------------- | --------- |
| Ana Trujillo Emparedados y helados | Mexico    |
| Around the Horn                    | UK        |
| B's Beverages                      | UK        |
| Bon app'                           | France    |
| Centro comercial Moctezuma         | Mexico    |
| Comércio Mineiro                   | Brazil    |
| Drachenblut Delikatessend          | Germany   |
| Du monde entier                    | France    |
| Eastern Connection                 | UK        |
| Familia Arquibaldo                 | Brazil    |
| Folies gourmandes                  | France    |
| Franchi S.p.A.                     | Italy     |
| Furia Bacalhau e Frutos do Mar     | Portugal  |
| GROSELLA-Restaurante               | Venezuela |
| Gourmet Lanchonetes                | Brazil    |
| HILARIÓN-Abastos                   | Venezuela |
| Königlich Essen                    | Germany   |
| LILA-Supermercado                  | Venezuela |
| LINO-Delicateses                   | Venezuela |
| Morgenstern Gesundkost             | Germany   |
| Océano Atlántico Ltda.             | Argentina |
| Pericles Comidas clásicas          | Mexico    |
| Reggiani Caseifici                 | Italy     |
| Romero y tomillo                   | Spain     |
| Seven Seas Imports                 | UK        |
| Simons bistro                      | Denmark   |
| Vaffeljernet                       | Denmark   |
| Wilman Kala                        | Finland   |
| Wolski                             | Poland    |

## Checks

- The first table is sorted by value in descending order.
- The two result sets have no customers in common.
- Separate SQLite checks covered multiple lines per order, duplicate customer names, mixed shippers and customers without orders. They also checked that the shipper is selected by name rather than a fixed ID.
