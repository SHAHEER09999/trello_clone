class DashboardController < ApplicationController

  before_action  :authenticate_user!
  def index
    @boards = policy_scope(Board)
  end
end