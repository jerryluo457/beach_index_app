from fastapi import FastAPI
from fastapi import HTTPException
from pydantic import BaseModel

app = FastAPI(title="Sargassum Beach API") #instantiates the main object used to construct, configure, and launch the web API. It serves as the central registry for the app's routes, middleware, and event handlers
BEACHES = {
    "jup": "ok", "jupiter": "ok",
    "lw": "murky", "lake_worth": "murky",
    "boyn": "good", "boynton": "good",
    "bcr": "unknown", "boca": "unknown",
}
#if I @ a decorator before a function when I call the function we actually call the decorator with the function as the parameter
@app.get("/") #"/" is a URL. A single forward slash represents the root URL
def root():
    return {"status": "ok"} #return a JSON

#we run with uvicorn main:app --reload, main:app refers to the app object in main.py, --reload restarts on every file save

@app.get("/beaches") #reads as: "when a GET request arrives at /beaches, call this function." The HTTP verbs map to intent:
def list_beaches():
    return{"Jupiter Inlet": "ok",
           "Lake Worth Inlet": "murky",
           "Boynton Inlet": "good"}

@app.get("/beach/{beach_id}") #we can have variable inputs
def get_beach(beach_id: str):
    beach_condition = BEACHES.get(beach_id)
    if beach_condition is None:
        raise HTTPException(status_code=404, detail="Unknown beach")
    return beach_condition

@app.get("/forecast/{beach_id}")
def get_forecast(beach_id: str):
    beach_condition = BEACHES.get(beach_id)
    if beach_condition is None:
        raise HTTPException(status_code = 404, detail="Not Found")
    return {beach_condition: "ok in a minute"}

class SubScores(BaseModel):
    sargassum: float | None      # None for beta beaches (Jupiter, Boca)
    weather: float
    tide: float
    crowd: float | None
    water: float | None

class Beach(BaseModel):
    id: str
    name: str
    lat: float
    lng: float
    index: float                 # the 0-10 aggregate
    label: str                   # "Light" / "Mild" / "Moderate" / "Heavy"
    temp: float
    supported: bool              # sargassum model supported on this camera?
    subscores: SubScores