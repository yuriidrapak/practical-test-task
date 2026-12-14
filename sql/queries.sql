SELECT
    c.CustomerName,
    c.Country,
    COUNT(DISTINCT o.OrderID) AS OrderCount,
    SUM(od.Quantity * p.Price) AS TotalValue
FROM Customers AS c
INNER JOIN Orders AS o ON o.CustomerID = c.CustomerID
INNER JOIN Shippers AS s ON s.ShipperID = o.ShipperID
INNER JOIN OrderDetails AS od ON od.OrderID = o.OrderID
INNER JOIN Products AS p ON p.ProductID = od.ProductID
WHERE s.ShipperName = 'United Package'
GROUP BY c.CustomerID, c.CustomerName, c.Country
ORDER BY TotalValue DESC, c.CustomerName ASC;

SELECT
    c.CustomerName,
    c.Country
FROM Customers AS c
WHERE EXISTS (
    SELECT 1
    FROM Orders AS o
    WHERE o.CustomerID = c.CustomerID
)
AND NOT EXISTS (
    SELECT 1
    FROM Orders AS o
    INNER JOIN Shippers AS s ON s.ShipperID = o.ShipperID
    WHERE o.CustomerID = c.CustomerID
      AND s.ShipperName = 'United Package'
)
ORDER BY c.CustomerName ASC;
