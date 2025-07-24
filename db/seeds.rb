user = User.find_or_create_by!(email: "test@email.com") do |u|
  u.password = "shaheer"
end

5.times do |i|
  Board.find_or_create_by!(user: user, name: "Board #{i + 1}")
end

Board.find_each do |board|
  5.times do |i|
    list = List.find_or_create_by!(board: board, title: "List #{i + 1}")

    5.times do |j|
      Item.find_or_create_by!(list: list, title: "Item #{j + 1}")
    end
  end
end
