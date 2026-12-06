-- Pixel Pam and Bjorn move from common to uncommon (Poppy's rule: commons get a Passive level 7; Dean, 6 Dec 2026).
-- The server draws summons by rarity, so its item list has to agree with data/rules.json.
-- Their era gear keeps its old rarity, so nothing else changes. NOT APPLIED until Dean approves.
update public.os2_item set rarity = 'uncommon' where kind = 'hero' and id in ('pam', 'bjorn');
