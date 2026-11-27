// TEMPORÁRIO: aplica a correção das fichas da prof.ª Waleria (removido logo após o uso).
const D = require('./_fix.json');
module.exports = async (req, res) => {
  const r = await fetch('https://msqbguispziyazhmwrzh.supabase.co/rest/v1/rpc/mapeamento_fix_lote', {
    method: 'POST',
    headers: { apikey: 'sb_publishable_3LJPN4rp4Tl3n6ybuWrP-Q_6n0cCSwy', 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_segredo: D.segredo, p: { itens: D.itens, apagar: D.apagar } })
  });
  res.status(r.status).send(await r.text());
};
