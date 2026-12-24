from itertools import count
from typing import Annotated

from fastapi import FastAPI, HTTPException, Response
from pydantic import BaseModel, StringConstraints

from errors import tidy_errors

next_id = count(4)
stories = {
    1: {'id': 1, 'title': 'The lost star'},
    2: {'id': 2, 'title': 'The boy in the dark cloak'},
    3: {'id': 3, 'title': 'The letter that flew'},
}

app = FastAPI()
tidy_errors(app)


class NewStory(BaseModel):
    # Cuts the spaces at both ends, and says no if nothing is left
    title: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)]


# Read many, a page at a time
@app.get('/v1/stories')
def list_stories(after: int = 0):
    found = [s for s in stories.values() if s['id'] > after][:3]
    page = found[:2]
    return {'stories': page, 'next': page[-1]['id'] if len(found) > 2 else None}


# Read one
@app.get('/v1/stories/{story_id}')
def get_story(story_id: int):
    if story_id not in stories:
        raise HTTPException(404, 'There is no such story')
    return stories[story_id]


# Add one
@app.post('/v1/stories', status_code=201)
def add_story(new: NewStory, response: Response):
    story = {'id': next(next_id), 'title': new.title}
    stories[story['id']] = story
    response.headers['Location'] = f"/v1/stories/{story['id']}"
    return story


# Remove one. Asking twice does no harm.
@app.delete('/v1/stories/{story_id}', status_code=204)
def remove_story(story_id: int):
    stories.pop(story_id, None)
