import { Controller } from "@hotwired/stimulus"
import axios from 'axios'
import {get,  head,  map, sample} from 'lodash-es'

export default class extends Controller {
    HEADERS =  { 'ACCEPT': 'application/json'};
    BackgroundColor = ['bg-red-500', 'bg-blue-500', 'bg-green-500', 'bg-yellow-500', 'bg-slate-500'];
   
    getHeaders() {
        return Array.from(document.getElementsByClassName('kanban-board-header'));
    }
    getHeaderTitles() {
        return Array.from(document.getElementsByClassName('kanban-title-board'));
    }

    cursorifyHeaderTitles() {
        this.getHeaderTitles().forEach((headerTitle) => {
            headerTitle.classList.add('cursor-pointer');
        });
    }

    addLinkToHeaderTitles(boards) {
        this.getHeaderTitles().forEach((headerTitle , index) =>{
            headerTitle.addEventListener('click' ,() => {
                Turbo.visit(`${this.element.dataset.boardListsUrl}/${boards[index].id}/edit`);
            })
        })
    }
    
    buildBoardDeleteButton(boardId) {
        const button = document.createElement('button');
        button.classList.add('kanban-title-button');
        button.classList.add('btn');
        button.classList.add('btn-default');
        button.classList.add('mr-1');
        button.classList.add('btn-xs');
        button.textContent = 'x';
        button.addEventListener('click', (e) => {
            e.preventDefault();
            console.log('delete board' , boardId);
            axios.delete(`${this.element.dataset.boardListsUrl}/${boardId}`, { headers: this.HEADERS }).then((_) => {
                Turbo.visit(window.location.href);
             })
        });
        return button;
    }

    addHeaderDeleteButton(boards) {
        this.getHeaders().forEach((header , index) =>{
            header.appendChild(this.buildBoardDeleteButton(boards[index].id));
        })
    }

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
            return {
                'id': get(board, 'id'),
                'title': get(board, 'attributes.title'),
                'class': this.buildClassList(),
                'item': this.buildItems(get(board, 'attributes.items.data')),
            }
        });
    }

    buildClassList(){
        return `text-white,  ${sample(this.BackgroundColor)}`;
    }
    buildKanban(boards) {
        new jKanban ({
            element: `#${this.element.id}`,                                           // selector of the kanban container
            boards: boards,     
            itemAddOptions: {
                enabled: true,                                              // add a button to board for easy item creation                                             // position the button on footer
            },                  
            buttonClick: () => {
                console.log('board click');
            },                   // callback when any board stop drag
            dragendBoard: (el) => {
                axios.put(`${this.element.dataset.apiUrl}/${el.dataset.id}`,
                {
                 position: el.dataset.order - 1
                    
                },
                {
                    headers: this.HEADERS,
                })
            },                        // json of boards
        })
    }
    connect() {
        const url = this.element.dataset.apiUrl    
        axios.get(url, { headers: this.HEADERS })
          .then((response) => {
            this.buildKanban(this.buildBoards(response.data));
            this.cursorifyHeaderTitles();
            this.addLinkToHeaderTitles(this.buildBoards(response.data));
            this.addHeaderDeleteButton(this.buildBoards(response.data));
          })
      }
}