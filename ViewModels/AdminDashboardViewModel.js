$(function () {
    var model = new Vue({
        el: '#AdminDashboardModel',
        data: {
            ProjectCodes: [],
            ProjectCode: '',
            CustomerCount: 0,
            CollectionCount: 0,
            PendingApprovalCount: 0,
        },
        methods: {
            GetProjectCodes: function () {
                axios.get('../../api/Administration/GetCustomerListReportFilter')
                    .then(response => {
                        var mapItemProjects = $.map(response.data.Projects, function (item) {
                            return result = {
                                Text: item,
                                Value: item
                            };
                        });

                        this.ProjectCodes = mapItemProjects;
                        this.ProjectCode = response.data.Projects[0];
                        this.GetCount();
                    });
            },
            ChangeProject: function () {
                this.GetCount();
            },
            GetCount: function () {
                axios.get('../../api/Administration/GetCountForAdminDashboard?projectCode=' + this.ProjectCode)
                    .then(response => {
                        var obj = response.data;
                        this.CustomerCount = response.data.CustomerCount;
                        this.CollectionCount = response.data.CollectionCount;
                        this.PendingApprovalCount = response.data.PendingApprovalCount;
                        
                        const ctx = document.getElementById('SalesChart').getContext('2d');
                        const myChart = new Chart(ctx, {
                            type: 'bar',
                            data: {
                                labels: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
                                datasets: [{
                                    label: 'Parameter 1',
                                    data: [
                                        obj.JanuaryCollection,
                                        obj.FebruaryCollection,
                                        obj.MarchCollection,
                                        obj.AprilCollection,
                                        obj.MayCollection,
                                        obj.JuneCollection,
                                        obj.JulyCollection,
                                        obj.AugustCollection,
                                        obj.SeptemberCollection,
                                        obj.OctoberCollection,
                                        obj.NovemberCollection,
                                        obj.DecemberCollection,
                                    ],
                                    backgroundColor: 'rgba(200, 177, 47, 0.2)',
                                    borderColor: '#c8b12f',
                                    borderWidth: 1
                                }]
                            },
                            options: {
                                scales: {
                                    y: {
                                        beginAtZero: true
                                    }
                                }
                            }
                        });
                    });
            },
        },
        mounted: function () {
            this.GetProjectCodes();
        }
    });
})


