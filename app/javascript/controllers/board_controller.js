import { Controller } from "@hotwired/stimulus"
import axios from 'axios'
import {get,  map, sample} from 'lodash-es'

export default class extends Controller {
    HEADERS =  { 'ACCEPT': 'application/json'};
    BackgroundColor = ['bg-red-500', 'bg-blue-500', 'bg-green-500', 'bg-yellow-500', 'bg-slate-500'];
   
    buildItems(itemsData) {
        return map(itemsData, (item) => {
            return {
                'id': get(item, 'id'),
                'title': get(item, 'attributes.title'),
                'class': this.buildClassList(),
            }
        });
    }
    buildBoards(boardsData) {
        return map(boardsData['data'], (board) => {
            console.log('Board', board);
            return {
                'id': get(board, 'id'),
                'title': get(board, 'attributes.title'),
                'class': this.buildClassList(),
                'item': this.buildItems(get(board, 'attributes.items.data')),
            }
        });
    }

    buildClassList(){
        return `text-white, ${sample(this.BackgroundColor)}`;
    }
    buildKanban(boards) {
        new jKanban ({
            element: `#${this.element.id}`,                                           // selector of the kanban container
            boards: boards,     
            itemAddOptions: {
                enabled: true,                                              // add a button to board for easy item creation                                             // position the button on footer
            },                                        // json of boards
        })
    }
    connect() {
        const url = this.element.dataset.apiUrl
        console.log('Fetching from:', url)
    
        axios.get(url, { headers: this.HEADERS })
          .then((response) => {
            console.log('API Response:', response)
            this.buildKanban(this.buildBoards(response.data))
          })
          .catch((error) => {
            console.error('API Fetch Failed:', error)
          })
      }
}
