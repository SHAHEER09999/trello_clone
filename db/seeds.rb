user = User.find_or_create_by!(email: "test@email.com") do |u|
  u.password = "shaheer"
end

5.times do |i|
  Board.find_or_create_by!(user: user, name: "Board #{i + 1}")
end

Board.find_each do |board|
  5.times { |i| List.create(board: board,title: "List #{i+1}",position: i) }
   board.reload.lists.each do |list|
    5.times { |i| Item.create(list: list, title: "Item #{i+1}") }
   end
  end
