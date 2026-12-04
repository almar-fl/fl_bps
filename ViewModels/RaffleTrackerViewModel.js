$(function () {

    var model = new Vue({
        el: '#raffleTrackerModel',
        data: {
            Projects: [],
            ProjectCode: '',
            List: [],
            RaffleTrackerList: [],
            TotalParticipant: 0,
            TotalTicketCount: 0,
            TableFilterModel: {
                SearchTerm: undefined,
                NumberOfRows: 10,
                PageIndex: 0,
                TotalRows: 0,
                Project: ''
            },
        },
        methods: {
            GetFilters: function () {
                axios.get('../../api/Administration/GetCustomerListReportFilter')
                    .then(response => {
                        var mapItemProjects = $.map(response.data.Projects, function (item) {
                            return result = {
                                Text: item,
                                Value: item
                            };
                        });

                        this.ProjectCode = response.data.Projects[0];
                        this.Projects = mapItemProjects;

                        this.GetRaffleTracker();
                    });
            },
            ChangeProject: function () {
                this.TableFilterModel.Project = this.ProjectCode;
                this.GetRaffleTracker();
            },
            GetRaffleTracker: function () {
                var model = this;

                axios.post('../../api/Administration/GetRaffleTrackerListTable', model.TableFilterModel)
                    .then(response => {
                        this.RaffleTrackerList = response.data.Data;
                        this.TableFilterModel.PageIndex = response.data.PageIndex;
                        this.TableFilterModel.TotalRows = response.data.TotalRows;


                        this.TotalParticipant = response.data.TotalParticipant;
                        this.TotalTicketCount = response.data.TotalTicketCount;
                    });
            },
            TablePageClick: function (val) {
                this.TableFilterModel.PageIndex = val;
                this.GetRaffleTracker();
            },
            TableNextPage: function (val) {
                this.TableFilterModel.PageIndex = this.TableFilterModel.PageIndex + (val ? 1 : -1);
                this.GetRaffleTracker();
            },
            GetList: function () {
                axios.get('../../api/Administration/GetListRaffleTracker')
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.List = response.data;
                        }
                    });
            },
        },
        mounted: function () {
            this.GetFilters()
        },
        watch: {
            'TableFilterModel.SearchTerm': function () {
                this.TableFilterModel.PageIndex = 0;
                this.debouncedGetList();
            },
            'TableFilterModel.NumberOfRows': function (val) {
                this.TableFilterModel.NumberOfRows = val;
                this.TableFilterModel.TotalRows = 0;

                this.GetRaffleTracker();
            }
        },
        created: function () {

            this.debouncedGetList = _.debounce(this.GetRaffleTracker, 500);

        }
    });

})