string js_string(string text)
{
	text = text.replace_string("\\", "\\\\");
	text = text.replace_string("\"", "\\\"");
	text = text.replace_string("\r", "\\r");
	text = text.replace_string("\n", "\\n");
	return "\"" + text + "\"";
}

item named_item(string name)
{
	if (name == "") return $item[none];
	return name.to_item();
}

string item_image(string name)
{
	item it = named_item(name);
	if (it == $item[none] || it.image == "") return "/images/itemimages/question.gif";
	return "/images/itemimages/" + it.image;
}

string gem_json(string name, string effect)
{
	return "\"" + name.to_lower_case().replace_string("\"", "\\\"") + "\":{\"name\":" + js_string(name) + ",\"effect\":" + js_string(effect) + ",\"image\":" + js_string(item_image(name)) + "}";
}

string gem_catalog_json()
{
	string [int] rows;
	rows[count(rows)] = gem_json("baconstone", "Mysticality +11%");
	rows[count(rows)] = gem_json("brown crock marble", "+2% Combat Initiative");
	rows[count(rows)] = gem_json("bumblebee marble", "+5% Combat Initiative");
	rows[count(rows)] = gem_json("crystalline cheer", "+5 Sleaze Damage, +5 Damage to Sleaze Spells");
	rows[count(rows)] = gem_json("crystallized pumpkin spice", "+20% Food Drops from Monsters");
	rows[count(rows)] = gem_json("cubic zirconia", "Maximum MP +10%");
	rows[count(rows)] = gem_json("Eye Agate", "+25% Damage vs. Zombies");
	rows[count(rows)] = gem_json("glimmering golden crystal", "+1 familiar exp");
	rows[count(rows)] = gem_json("glowing New Age crystal", "5-10 MP regen");
	rows[count(rows)] = gem_json("green peawee marble", "+1% Combat Initiative");
	rows[count(rows)] = gem_json("hameethyst", "Muscle +11%");
	rows[count(rows)] = gem_json("heart of the volcano", "+5 Hot Damage, +5 Damage to Hot Spells");
	rows[count(rows)] = gem_json("Lapis Lazuli", "+10 Stench Damage");
	rows[count(rows)] = gem_json("lemonade marble", "+4% Combat Initiative");
	rows[count(rows)] = gem_json("lunar isotope", "+10% Pickpocket Chance");
	rows[count(rows)] = gem_json("massive gemstone", "+10% Item Drops from Monsters");
	rows[count(rows)] = gem_json("porquoise", "Moxie +11%");
	rows[count(rows)] = gem_json("rhinestone", "+1 Moxie Stats Per Fight");
	rows[count(rows)] = gem_json("Rubee", "+10 Hot Damage");
	rows[count(rows)] = gem_json("shadow glass", "+10 Spooky Damage");
	rows[count(rows)] = gem_json("shard of double-ice", "+10 Cold Damage");
	rows[count(rows)] = gem_json("steely marble", "+8% Combat Initiative");

	string out = "{";
	foreach i, row in rows out += (i == 0 ? "" : ",") + row;
	return out + "}";
}

void main()
{
	string page = visit_url();
	string assets = "<link rel=\"stylesheet\" href=\"/relay/eternity_codpiece_gems.css\">";
	assets += "<script>window.ECG_GEM_CATALOG=" + gem_catalog_json() + ";</script>";
	assets += "<script src=\"/relay/eternity_codpiece_gems.js\"></script>";

	if (page.contains_text("</body>")) page = page.replace_string("</body>", assets + "</body>");
	else page += assets;
	write(page);
}
