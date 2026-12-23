import json
from urllib.request import Request, urlopen
from urllib.error import HTTPError
base = "http://127.0.0.1:8080"
with urlopen(base + "/",timeout=15) as response:
    page=response.read().decode()
    assert "<app-root>" in page and "main-" in page
def compare(content,status):
    req=Request(base+"/api/compare",data=content.encode(),headers={"Content-Type":"text/csv"})
    try:
        with urlopen(req, timeout=15) as response:
            assert response.status==status
            return json.load(response)
    except HTTPError as e:
        assert e.code==status
        return json.load(e)
header="location,date,tmax_c,precipitation_mm,source\n"
rows=compare(header+"A,2026-01-01,31,0,Sample\nA,2026-01-02,29,2,Sample",200)
assert rows[0]["meanHigh"]==30 and rows[0]["hotDays"]==1 and rows[0]["rainfall"]==2
assert "error" in compare(header+"A,2026-02-30,31,0,Sample",400)
assert "error" in compare("x"*1_000_001,413)
print("Angular root, Java CSV calculation, validation and body limit passed")
