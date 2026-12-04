$(function () {

    var model = new Vue({
        el: '#referenceModel',
        data: {
            Id: 0,
            ReferenceTypeId: 0,
            Code: '',
            Name: '',
            ReferenceList: [],
            List: [],
            ReferenceType: [],
            TableFilterModel: {
                SearchTerm: undefined,
                NumberOfRows: 10,
                PageIndex: 0,
                TotalRows: 0,
                Code: '',
            },
        },
        methods: {
            GetReference: function () {
                var model = this;
                axios.post('../../api/Administration/GetReferenceListTable', model.TableFilterModel)
                    .then(response => {
                        this.ReferenceList = response.data.Data;
                        this.TableFilterModel.PageIndex = response.data.PageIndex;
                        this.TableFilterModel.TotalRows = response.data.TotalRows;
                    });
            },
            TablePageClick: function (val) {
                this.TableFilterModel.PageIndex = val;
                this.GetReference();
            },
            TableNextPage: function (val) {
                this.TableFilterModel.PageIndex = this.TableFilterModel.PageIndex + (val ? 1 : -1);
                this.GetReference();
            },
            GetList: function () {
                axios.get('../../api/Administration/GetListReference')
                    .then(response => {
                        (app.notNullOrUndefined(response.data))
                        this.List = response.data;
                    });
            },
            GetReferenceType: function () {
                axios.get('../../api/Administration/GetListReferenceType')
                    .then(response => {
                        (app.notNullOrUndefined(response.data))


                        this.ReferenceType = response.data.sort(function (a, b) {
                            if (a.Name.toLowerCase() < b.Name.toLowerCase()) return -1;
                            if (a.Name.toLowerCase() > b.Name.toLowerCase()) return 1;
                            return 0;
                        });
                        this.TableFilterModel.Code = this.ReferenceType[0].Code;
                        this.GetReference();
                    });
            },
            AddNew: function () {
                this.ReferenceTypeId = this.ReferenceList[0].ReferenceType.Id;
                this.Id = 0;
                this.Code = this.ReferenceList[0].ReferenceType.Code + "_";
                this.Name = ''
                $('#reference-modal').modal()
            },
            Edit: function (id) {
                axios.get('../../api/Administration/GetByReferenceId?id=' + id)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.Id = response.data.Id;
                            this.Code = response.data.Code;
                            this.Name = response.data.Name;
                            this.ReferenceTypeId = response.data.ReferenceTypeId;
                            $('#reference-modal').modal()
                        }
                    });
            },
            Delete: function (id) {
                if (axios.get('../../api/Administration/GetByReferenceId?id=' + id)) {
                    alert('Deleted successfully')
                }
                else {
                    alert('Not successful')
                }
            },
            Save: function () {
                var param = {
                    Id: this.Id,
                    Code: this.Code,
                    Name: this.Name,
                    ReferenceTypeId: this.ReferenceTypeId
                };

                axios.post(param.Id == 0 ? '../../api/Administration/CreateReference' : '../../api/Administration/EditReference', param)
                    .then(response => {
                        appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Reference Saving Successful' : 'Reference Saving Failed', response.data.Messages);
                        if (response.data.IsSuccessful) {
                            this.GetReference();
                            this.ClearValues();
                        }
                    });
            },
            ClearValues: function () {
                this.Id = 0;
                this.Code = '';
                this.Name = '';
                this.ReferenceTypeId = 0;
                $('#reference-modal').modal('hide')
            }
        },
        mounted: function () {
            this.GetReferenceType()
        },
        watch: {
            'TableFilterModel.SearchTerm': function () {
                this.TableFilterModel.PageIndex = 0;
                this.debouncedGetList();
            },
            'TableFilterModel.NumberOfRows': function (val) {
                this.TableFilterModel.NumberOfRows = val;
                this.TableFilterModel.TotalRows = 0;

                this.GetReference();
            }
        },
        created: function () {

            this.debouncedGetList = _.debounce(this.GetReference, 500);

        }
    });

})