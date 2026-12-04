$(function () {

    var formData = new FormData();
    var fileReader = new FileReader();
    var model = new Vue({
        el: '#intermentBookingsModel',
        data: {
            APIURL: pscAPI,
            Appointments: {
                ContractId: '',
                ContractKey: '',
                PANo: '',
                Lot: '',
                Project: '',
                ProjectDescription: '',
                TimeOfInterment: '',
                DeceasedFirstName: '',
                DeceasedMiddleName: '',
                DeceasedLastName: '',
                Balance: 0,
                BalanceFormatted: '',
                PaymentStatus: '',
                Note: '',
                Age: 0,
                MarbleCharacter: '',
                MarbleMessage: '',
                AuthorizedPerson: '',
                MarbleEpitaph: '',
                MarbleDate: '',
                EpitaphImageURL: '../Content/Images/epitaph-icon-transparent.png',
                FuneralHomeName: '',
                FuneralHomeAddress: '',
                FuneralContactNo: '',
                EpitaphText: '',
                IsPartialPayment: false,
                PartialPayment: 0,
                SelectedBodyType: '',
                MainIntermentBodyType: '',
                Rider: '',
                TimeOfAppointment: '',
                EndTimeOfAppointment: '',
                TypeOfDay: '',
            },
            AppointmentDetails: {
                DeceasedFirstName: '',
                DeceasedMiddleName: '',
                DeceasedLastName: '',
                DateOfBirth: '',
                DateOfDeath: '',
                DateOfInterment: '',
                IntermentBodyType: '',
                IsSeniorCitizen: false,
                SeniorCitizenIdNumber: '',
                Address: '',
                RelationToLotOwner: '',
                Representative: '',
                RepMobileNumber: '',
                MarbleDate: '',
                Age: '',
            },
            HasSecondDeceased: false,
            IntermentAppointmentDetails2: {
                DeceasedFirstName: '',
                DeceasedMiddleName: '',
                DeceasedLastName: '',
                DateOfBirth: '',
                DateOfDeath: '',
                DateOfInterment: '',
                IntermentBodyType: '',
                IsSeniorCitizen: false,
                SeniorCitizenIdNumber: '',
                Address: '',
                RelationToLotOwner: '',
                Representative: '',
                RepMobileNumber: '',
                MarbleDate: '',
                Age: '',
            },
            HasThirdDeceased: false,
            IntermentAppointmentDetails3: {
                DeceasedFirstName: '',
                DeceasedMiddleName: '',
                DeceasedLastName: '',
                DateOfBirth: '',
                DateOfDeath: '',
                DateOfInterment: '',
                IntermentBodyType: '',
                IsSeniorCitizen: false,
                SeniorCitizenIdNumber: '',
                Address: '',
                RelationToLotOwner: '',
                Representative: '',
                RepMobileNumber: '',
                MarbleDate: '',
                Age: '',
            },
            IntermentAppointments: [],
            SelectedIntermentAppointment: [],
            SelectedIntermentAppointmentDetails: [],
            SelectedIntermentAppointmentFees: [],
            AddedIntermentAppointmentFees: [],
            SelectedAddedFees: [],
            DefaultIntermentAppointmentFees: [],
            FinalIntermentAppointmentFees: [],
            SelectedIntermentAppointmentRequirements: [],
            SelectedAppointmentId: '',
            SelectedAppointmentDetailsId: '',
            SelectedIntermentStatus: '',
            RequirementId: '',
            RequirementId: '',
            RequirementCode: '',
            RequirementName: '',
            IsFileUploaded: false,
            IntermentFees: [],
            IntermentRequirements: [],
            SelectedIntermentRequirement: [],
            RequirementExtension: '',
            Statuses: [],
            RequirementStatuses: [],
            Contracts: [],
            ContractList: [],
            Epitaphs: [
                { Text: "Your memories will remain in our hearts", Value: "Your memories will remain in our hearts" }, 
                { Text: "Your light will shine forever", Value: "Your light will shine forever" },
                { Text: "Ours for awhile; God's forever", Value: "Ours for awhile; God's forever" },
                { Text: "The Lord have you in His divine keeping", Value: "The Lord have you in His divine keeping" },
            ],
            Inscription: [
                { Text: "In Loving Memory", Value: "In Loving Memory" }, 
                { Text: "Rest In Peace", Value: "Rest In Peace" },
                { Text: "Forever In Our Hearts", Value: "Forever In Our Hearts" },
                { Text: "With Love And Prayers", Value: "With Love And Prayers" },
            ],
            MarbleCharacters: [
                { Text: 'None', Value: 'epitaph-icon-transparent' },
                { Text: 'Cross', Value: 'cross' },
                { Text: 'Bible', Value: 'bible' },
                { Text: 'Flower', Value: 'flower' }
            ],
            TableFilterModel: {
                Projects: [],
                Project: '',
                SearchTerm: undefined,
                NumberOfRows: 10,
                PageIndex: 0,
                TotalRows: 0,
                StatusCode: 'INTERMENT_STATUS_PENDING',
                Project: '',
            },
            TotalFees: 0,
            FinalTotalFees: 0,
            TimeSlot: [],
            FinalSchedule: {
                IntermentId: '',
                AppointmentDate: '',
                IntermentDate: '',
                TimeSlot: '',
                Message: '',
                StartTime: '',
                EndTime: '',
            },
            ErrorModel: {
                Remarks: '',
                AppointmentDate: '',
                IntermentDate: '',
                TimeSlot: '',
                Message: '',
            },
            SelectedTimeSlotId: '',
            HasSeniorPwdDiscount: false,
            IsCustomFeesValid: false,
            LastDisplayOrder: 0,
            VatRate: 0.12, // Assuming a VAT rate of 12%
            ScPwdDiscountRate: 0.20, // Assuming a 20% discount for SC/PWD
            AppointmentDetailsSelected: [],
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

                        this.TableFilterModel.Project = response.data.Projects[35];
                        this.TableFilterModel.Projects = mapItemProjects;
                        this.GetStatuses();
                        this.GetAppointments();
                    });
            },
            ChangeProject: function () {
                this.GetAppointments();
            },
            GetAppointments: function () {
                axios.post('../../api/Administration/GetIntermentAppointmentApprovalListTable', this.TableFilterModel)
                    .then(response => {
                        this.IntermentAppointments = response.data.Data.sort(function (a, b) {
                            // Compare dates
                            if (a.DateOfAppointment < b.DateOfAppointment) return -1;
                            if (a.DateOfAppointment > b.DateOfAppointment) return 1;

                            // If dates are equal, compare times
                            return a.TimeOfAppointment.localeCompare(b.TimeOfAppointment);
                        });

                        this.TableFilterModel.PageIndex = response.data.PageIndex;
                        this.TableFilterModel.TotalRows = response.data.TotalRows;
                    });
            },
            TablePageClick: function (val) {
                this.TableFilterModel.PageIndex = val;
                this.GetAppointments();
            },
            TableNextPage: function (val) {
                this.TableFilterModel.PageIndex = this.TableFilterModel.PageIndex + (val ? 1 : -1);
                this.GetAppointments();
            },
            IntermentApproval: function () {

                Swal.fire({
                    title: 'Success!',
                    text: 'Interment Booking was successfully approved',
                    icon: 'success',
                    confirmButtonText: 'DONE',
                    allowOutsideClick: false, // Disable clicking outside to close
                    backdrop: true // Show backdrop
                });
            },
            GetAppointmentDetails: function (id, method, status) {
                this.SelectedIntermentStatus = status;
                this.ClearIntermentTables();
                this.SelectedAppointmentId = id;

                if (method == "IntermentFees") {
                    this.GetIntermentFees(id);
                }

                axios.get('../../api/Administration/GetIntermentAppointmentDetailsByAppointmentId?id=' + id)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.AppointmentDetailsSelected = response.data;
                            this.SelectedIntermentAppointment = response.data.intermentAppointments;
                            this.SelectedIntermentAppointmentDetails = response.data.intermentAppointmentDetails;

                            //Get Interment Requirements
                            this.SelectedIntermentAppointmentRequirements = response.data.intermentRequirements;

                            this.FinalSchedule.IntermentId = id;
                            this.ClearFinalSchedule();
                            this.ClearErrorModel();
                            if (method == "IntermentDetails") {
                                this.FinalSchedule.AppointmentDate = this.SelectedIntermentAppointment.DateOfAppointment.slice(0, 16);
                                this.FinalSchedule.IntermentDate = moment(this.SelectedIntermentAppointment.DateOfInterment).format('YYYY-MM-DD');
                                this.GetIntermentTimeSlot();
                                this.FinalSchedule.TimeSlot = this.SelectedIntermentAppointment.TimeSlotId;
                                this.SelectedTimeSlotId = this.SelectedIntermentAppointment.TimeSlotId;
                                this.FinalSchedule.StartTime = this.SelectedIntermentAppointment.TimeOfAppointment;
                                this.FinalSchedule.EndTime = this.SelectedIntermentAppointment.EndTimeOfAppointment;
                                this.FinalSchedule.Message = this.SelectedIntermentAppointment.Message;
                                this.SelectedIntermentAppointment.PaymentTransaction.LastModifiedDate = moment(this.SelectedIntermentAppointment.PaymentTransaction.LastModifiedDate).format('YYYY-MM-DD');
                            }
                            if (method == "IntermentFees") {
                                $("#loading-wrapper").fadeIn();

                                this.SelectedIntermentAppointment.PaymentTransaction.LastModifiedDate = moment(this.SelectedIntermentAppointment.PaymentTransaction.LastModifiedDate).format('YYYY-MM-DD');

                                //Check if has senior pwd discount
                                var HasSeniorPwdDiscount = false;
                                $.each(response.data.intermentAppointmentDetails, function (i, v) {
                                    if (v.IsSeniorCitizen) {
                                        HasSeniorPwdDiscount = true;
                                    }
                                });
                                this.HasSeniorPwdDiscount = HasSeniorPwdDiscount;

                                // #region Initial Interment Fees Reqion
                                var initialIntermentFee = 0;

                                //Initial Interment Fees
                                this.SelectedIntermentAppointmentFees = response.data.intermentFees;
                                const fees = response.data.intermentFees;

                                //Net After Deduction 
                                var deductionNet = fees[3].Amount - fees[4].Amount;
                                this.SelectedIntermentAppointmentFees.push({ Id: "", Key: "", NameOfFee: "Net After Deduction", Amount: deductionNet, DisplayOrder: 6, IsAvailed: true, IsDisabled: true, TypeOfFees: "INITIAL" });

                                //Net after Discretionary Discount 
                                var discretionaryDiscountNet = deductionNet - fees[5].Amount;
                                this.SelectedIntermentAppointmentFees.push({ Id: "", Key: "", NameOfFee: "Net After Discretionary Discount", Amount: discretionaryDiscountNet, DisplayOrder: 8, IsAvailed: true, IsDisabled: true, TypeOfFees: "INITIAL" });

                                initialIntermentFee = discretionaryDiscountNet;

                                //If has senior/pwd discount
                                if (HasSeniorPwdDiscount) {
                                    initialIntermentFee = 0;
                                    //Calculate Vat
                                    var vatAmount = discretionaryDiscountNet * this.VatRate;
                                    this.SelectedIntermentAppointmentFees.push({ Id: "", Key: "", NameOfFee: "Less: VAT", Amount: vatAmount, DisplayOrder: 9, IsAvailed: true, IsDisabled: false, TypeOfFees: "INITIAL" });

                                    //Net Of Vat
                                    var vatNet = discretionaryDiscountNet - vatAmount;
                                    this.SelectedIntermentAppointmentFees.push({ Id: "", Key: "", NameOfFee: "Interment fee, net of VAT", Amount: vatNet, DisplayOrder: 10, IsAvailed: true, IsDisabled: true, TypeOfFees: "INITIAL" });

                                    //Calculate SC/PWD Discount
                                    var scPwdDiscountAmount = vatNet * this.ScPwdDiscountRate;
                                    this.SelectedIntermentAppointmentFees.push({ Id: "", Key: "", NameOfFee: "Less: SC/PWD discount", Amount: scPwdDiscountAmount, DisplayOrder: 11, IsAvailed: true, IsDisabled: false, TypeOfFees: "INITIAL" });

                                    //Calculate Net Of Interment
                                    var intermentFeeNet = vatNet - scPwdDiscountAmount;
                                    this.SelectedIntermentAppointmentFees.push({ Id: "", Key: "", NameOfFee: "Net Interment Fee", Amount: intermentFeeNet, DisplayOrder: 12, IsAvailed: true, IsDisabled: false, TypeOfFees: "INITIAL" });

                                    initialIntermentFee = intermentFeeNet;
                                }

                                //Initial Total Fees
                                this.TotalFees =
                                    initialIntermentFee + fees[0].Amount + fees[1].Amount + fees[2].Amount;
                                this.SelectedIntermentAppointmentFees.sort((a, b) => a.DisplayOrder - b.DisplayOrder);

                                // #endregion

                                // #region Final Interment Fees Reqion
                                var finalIntermentFee = 0;

                                //Final Interment Fees
                                this.DefaultIntermentAppointmentFees = response.data.finalIntermentFees;
                                this.FinalIntermentAppointmentFees = response.data.finalIntermentFees;
                                const finalFees = response.data.finalIntermentFees;

                                //Net After Deduction 
                                var finalDeductionNet = finalFees[3].Amount - finalFees[4].Amount;
                                this.FinalIntermentAppointmentFees.push({ Id: "", Key: "", NameOfFee: "Net After Deduction", Amount: finalDeductionNet, DisplayOrder: 6, IsAvailed: true, IsDisabled: true, TypeOfFees: "EXCLUDED" });

                                //Net after Discretionary Discount 
                                var finaldiscretionaryDiscountNet = finalDeductionNet - finalFees[5].Amount;
                                this.FinalIntermentAppointmentFees.push({ Id: "", Key: "", NameOfFee: "Net After Discretionary Discount", Amount: finaldiscretionaryDiscountNet, DisplayOrder: 8, IsAvailed: true, IsDisabled: true, TypeOfFees: "EXCLUDED" });

                                finalIntermentFee = finaldiscretionaryDiscountNet;

                                //If has senior/pwd discount
                                if (HasSeniorPwdDiscount) {
                                    finalIntermentFee = 0;

                                    //Calculate Vat
                                    var finalVatAmount = finaldiscretionaryDiscountNet * this.VatRate;
                                    this.FinalIntermentAppointmentFees.push({ Id: "", Key: "", NameOfFee: "Less: VAT", Amount: finalVatAmount, DisplayOrder: 9, IsAvailed: true, IsDisabled: false, TypeOfFees: "EXCLUDED" });

                                    //Net Of Vat
                                    var finalVatNet = finaldiscretionaryDiscountNet - finalVatAmount;
                                    this.FinalIntermentAppointmentFees.push({ Id: "", Key: "", NameOfFee: "Interment fee, net of VAT", Amount: finalVatNet, DisplayOrder: 10, IsAvailed: true, IsDisabled: true, TypeOfFees: "EXCLUDED" });

                                    //Calculate SC/PWD Discount
                                    var finalScPwdDiscountAmount = finalVatNet * this.ScPwdDiscountRate;
                                    this.FinalIntermentAppointmentFees.push({ Id: "", Key: "", NameOfFee: "Less: SC/PWD discount", Amount: finalScPwdDiscountAmount, DisplayOrder: 11, IsAvailed: true, IsDisabled: false, TypeOfFees: "EXCLUDED" });

                                    //Calculate Net Of Interment
                                    var finalIntermentFeeNet = finalVatNet - finalScPwdDiscountAmount;
                                    this.FinalIntermentAppointmentFees.push({ Id: "", Key: "", NameOfFee: "Net Interment Fee", Amount: finalIntermentFeeNet, DisplayOrder: 12, IsAvailed: true, IsDisabled: false, TypeOfFees: "EXCLUDED" });

                                    finalIntermentFee = finalIntermentFeeNet;
                                }

                                //Compute Custom and additional fees
                                const customAdditionalFees = this.FinalIntermentAppointmentFees
                                    .filter(item => item.TypeOfFees !== "INITIAL" && item.TypeOfFees !== "EXCLUDED")
                                    .reduce((sum, item) => sum + item.Amount, 0);

                                //Final Total Fees
                                this.FinalTotalFees =
                                    finalIntermentFee + finalFees[0].Amount + finalFees[1].Amount + finalFees[2].Amount + parseFloat(customAdditionalFees);
                                this.FinalIntermentAppointmentFees.sort((a, b) => a.DisplayOrder - b.DisplayOrder);

                                // #endregion

                                $("#loading-wrapper").fadeOut();
                            }
                        }
                    });
            },
            ClearIntermentTables: function () {
                this.SelectedIntermentAppointment = [];
                this.SelectedIntermentAppointmentDetails = [];
                this.SelectedIntermentAppointmentFees = [];
                this.FinalIntermentAppointmentFees = [];
                this.SelectedIntermentAppointmentRequirements = [];
            },
            GetIntermentFees: function (id) {
                axios.get(this.APIURL + 'api/Reference/GetIntermentSetupsBy?projectCode=' + this.TableFilterModel.Project)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            var addedFees = []
                            $.each(response.data, function (i, v) {
                                addedFees.push({
                                    Amount: v.Amount,
                                    NameOfFee: v.NameOfFee,
                                    Remarks: "",
                                    IntermentAppointmentId: id,
                                    Id: v.Id,
                                    Key: v.Key,
                                    TypeOfFees: "FINAL",
                                    Selected: false,
                                });
                            });
                            this.AddedIntermentAppointmentFees = addedFees;
                        }
                    });
            },
            RemoveFee: function (id, name) {
                var param = {
                    Id:id
                }
                axios.post('../../api/Administration/RemoveFee', param)
                    .then(response => {
                        if (response.data.IsSuccessful) {
                            this.GetAppointmentDetails(this.SelectedAppointmentId, "IntermentFees", "");
                            appNotifier.Show('success', '', [name + ' has been successfully removed.']);
                            $('#addIntermentFeesModal').modal('hide');
                            $('#intermentFeesModal').modal('show');
                        }
                        else {
                            appNotifier.Show('error', '', [response.data.Messages]);
                        }
                    });
            },
            AddCustomIntermentFeeFee: function () {

                const filteredFees = this.FinalIntermentAppointmentFees.filter(obj => obj.TypeOfFees != 'EXCLUDED');
                var displayOrder = filteredFees.length;
                var addedOrder = 0;

                if (this.HasSeniorPwdDiscount) {
                    addedOrder = 7;
                }
                else {
                    addedOrder = 3;
                }

                //Get last display order
                this.FinalIntermentAppointmentFees.push({
                    Amount: "",
                    NameOfFee: "",
                    Remarks: "",
                    IntermentAppointmentId: 0,
                    IntermentSetupId: "",
                    IntermentSetupKey: "",
                    DisplayOrder: parseFloat(displayOrder) + parseFloat(addedOrder),
                    IsAvailed: true,
                    IsDisabled: false,
                    TypeOfFees: "CUSTOM",
                });
            },
            ShowAddIntermentFee: function (fees) {
                $('#intermentFeesModal').modal('hide');
                $('#addIntermentFeesModal').modal('show');

                this.FinalIntermentAppointmentFees.forEach((v, i) => {
                    const index = this.AddedIntermentAppointmentFees.findIndex(item => item.NameOfFee === v.NameOfFee);
                    if (index !== -1) {
                        this.AddedIntermentAppointmentFees.splice(index, 1);
                    }
                });

            },
            CloseAddIntermentFee: function () {
                $('#intermentFeesModal').modal('show');
                $('#addIntermentFeesModal').modal('hide');

            },
            PushAddedIntermentFees: function () {
                const filteredFees = this.FinalIntermentAppointmentFees.filter(obj => obj.TypeOfFees != 'EXCLUDED');
                var displayOrder = filteredFees.length;
                var addedOrder = 0;

                if (this.HasSeniorPwdDiscount) {
                    addedOrder = 7;
                }
                else {
                    addedOrder = 3;
                }

                this.AddedIntermentAppointmentFees.forEach((v, i) => {
                    if (v.Selected) {
                        this.FinalIntermentAppointmentFees.push({
                            Amount: v.Amount,
                            NameOfFee: v.NameOfFee,
                            Remarks: v.Remarks,
                            IntermentAppointmentId: v.IntermentAppointmentId,
                            IntermentSetupId: v.Id,
                            IntermentSetupKey: v.Key,
                            DisplayOrder: parseFloat(displayOrder) + parseFloat(addedOrder),
                            IsAvailed: true,
                            IsDisabled: false,
                            TypeOfFees: "FINAL",
                        });
                    }
                    else {
                        const index = this.FinalIntermentAppointmentFees.findIndex(item => item.IntermentSetupId === v.Id);
                        if (index !== -1) {
                            this.FinalIntermentAppointmentFees.splice(index, 1);
                        }
                    }
                });

                this.UpdateIntermentFees();
            },
            async UpdateIntermentFees() {
                 await this.ValidateCustomFees();

                if (this.IsCustomFeesValid) {
                    const filteredFees = this.FinalIntermentAppointmentFees.filter(obj => obj.TypeOfFees != 'EXCLUDED');
                    var param = {
                        IntermentFees: filteredFees,
                        IntermentAppointmentId: this.SelectedAppointmentId,
                        FinalAmountToBePaid: this.FinalTotalFees,
                    };

                    axios.post('../../api/Administration/UpdateIntermentFees', param)
                        .then(response => {
                            if (response.data.IsSuccessful) {
                                this.GetAppointmentDetails(this.SelectedAppointmentId, "IntermentFees", "");
                                appNotifier.Show('success', '', ['Interment Fees has been successfully updated']);
                                $('#addIntermentFeesModal').modal('hide');
                                $('#intermentFeesModal').modal('show');
                            }
                            else {
                                appNotifier.Show('error', '', response.data.Messages);
                            }
                        });
                }
                else {
                    appNotifier.Show('error', '', ['1 or more added custom fees is not valid.']);
                }
            },
            CalculateDiscretionaryDiscount: function () {
            },
            async ValidateCustomFees() {
                var finalTotalFees = 0;
                var isValid = true;
                $.each(this.FinalIntermentAppointmentFees, function (i, v) {
                    if (v.TypeOfFees == "CUSTOM") {
                        if (v.NameOfFee == "") {
                            isValid = false;
                        }
                        if (isNaN(parseFloat(v.Amount))) {
                            isValid = false;
                        }
                        else if (parseFloat(v.Amount) == 0) {
                            isValid = false;
                        }
                        else {
                            finalTotalFees = finalTotalFees + parseFloat(v.Amount);
                        }
                    }
                    if (v.TypeOfFees == "FINAL") {
                        if (v.NameOfFee == "") {
                            isValid = false;
                        }
                        if (isNaN(parseFloat(v.Amount))) {
                            isValid = false;
                        }
                        else if (parseFloat(v.Amount) == 0) {
                            isValid = false;
                        }
                        else {
                            finalTotalFees = finalTotalFees + parseFloat(v.Amount);
                        }
                    }
                });
                this.IsCustomFeesValid = isValid;
                this.FinalTotalFees = parseFloat(this.TotalFees) + finalTotalFees;
            },
            GetStatuses: function () {
                var code = 'INTERMENT_STATUS';
                axios.get('../../api/Administration/GetReferenceByReferenceType?referenceTypeCode=' + code)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.Statuses = response.data;
                        }
                    });
            },
            GetIntermentRequirementById: function (id) {
                axios.get('../../api/Administration/GetIntermentRequirementById?id=' + id)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.SelectedIntermentRequirement = response.data;
                            this.RequirementExtension = this.SelectedIntermentRequirement.FilePath.substr(this.SelectedIntermentRequirement.FilePath.length - 3);

                            // Load the PDF
                            pdfjsLib.getDocument(this.SelectedIntermentRequirement.FilePath).promise.then(function (pdfDoc_) {
                                pdfDoc = pdfDoc_;
                                renderPage(pageNum); // Render the first page
                            });
                        }
                    });
            },
            ZoomIn: function () {
                zoomLevel += 0.1; // Increase the zoom level by 0.1
                renderPage(pageNum); // Re-render the page with the updated zoom level
            },
            ZoomOut: function () {
                zoomLevel = Math.max(0.1, zoomLevel - 0.1); // Decrease the zoom level by 0.1, but prevent it from going below 0.1
                renderPage(pageNum); // Re-render the page with the updated zoom level
            },
            SetRequirement: function (appointmentid, appointmentDetailsId, id, code, name) {
                $('#intermentRequirementsModal').modal('hide')
                this.GetIntermentRequirementById(id);
                this.SelectedAppointmentId = appointmentid;
                this.SelectedAppointmentDetailsId = appointmentDetailsId;
                this.RequirementId = id;
                this.RequirementCode = code;
                this.RequirementName = name;

                this.SetDropzone();
                $("#my-dropzone").dropzone();
            },
            CloseRequirementModal: function () {
                $('#uploadRequirementsModal').modal('show')
                $('#intermentRequirementsModal').modal('hide')
            },
            CloseUploadRequirementModal: function () {
                $('#uploadRequirementsModal').modal('hide')
                $('#intermentRequirementsModal').modal('show')
            },
            SetDropzone: function () {
                Dropzone.autoDiscover = false;

                const myDropzoneElement = document.getElementById("my-dropzone");

                // If Dropzone is already initialized, destroy it
                if (Dropzone.instances.length > 0) {
                    Dropzone.instances.forEach((dz) => {
                        if (dz.element === myDropzoneElement) {
                            dz.destroy();
                        }
                    });
                }

                // Configure Dropzone
                Dropzone.options.myDropzone = {
                    paramName: "file", // The name that will be used to transfer the file
                    maxFiles: 1,
                    maxFilesize: 10, // MB
                    addRemoveLinks: true,
                    acceptedFiles: ".jpeg,.jpg,.png,.gif,.pdf", // Accepted file types
                    init: function () {
                        this.on("success", function (file, response) {
                            appNotifier.Show('success', 'Interment Requirements', ['File uploaded successfully.']);
                            $('#SubmitReq').prop('disabled', false);
                        });
                        this.on("error", function (file, errorMessage) {
                            appNotifier.Show('error', 'Interment Requirements', errorMessage);
                        });
                        this.on("addedfile", function (file) {
                            if (this.files.length > 1) {
                                // Remove the newly added file
                                this.removeFile(file);
                                appNotifier.Show('error', 'Interment Requirements', ['You can only upload one file.']);
                            }
                            else {
                                formData.delete('intermentRequirementFile');
                                formData.append('intermentRequirementFile', file);
                            }
                        });
                        this.on("removedfile", function (file) {
                            formData.delete('intermentRequirementFile');
                            if (this.files.length == 1) {
                                $('#SubmitReq').prop('disabled', false);
                            }
                            else {
                                $('#SubmitReq').prop('disabled', true);
                            }
                        });
                        //this.on("complete", function (file) {
                        //    // Optionally remove the file preview after upload
                        //    this.removeFile(file);
                        //});
                    },
                    // Validate file upload
                    accept: function (file, done) {
                        if (file.size > 10 * 1024 * 1024) { // 10 MB limit
                            appNotifier.Show('error', 'Interment Requirements', ['File is too large. Maximum size is 10MB.']);
                        }
                        else {
                            this.IsFileUploaded = true;
                            done();
                        }
                    }
                };
            },
            UploadRequirement: function () {
                formData.delete('intermentRequirement');

                var param = {
                    Id: this.RequirementId,
                    IntermentAppointmentDetailsId: this.SelectedAppointmentDetailsId,
                    Requirements: this.RequirementCode,
                    RequirementsName: this.RequirementName,
                };

                formData.append('intermentRequirement', JSON.stringify(param));

                axios.post('../../api/Administration/UploadIntermentRequirement', formData)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            if (response.data.IsSuccessful) {
                                this.GetAppointmentDetails(this.SelectedAppointmentId, "", "");
                                formData.delete('intermentRequirementFile');
                                $('#uploadRequirementsModal').modal('hide')
                                $('#intermentRequirementsModal').modal('show')

                                //Remove Dropzone files
                                Dropzone.autoDiscover = false;

                                const myDropzoneElement = document.getElementById("my-dropzone");

                                // If Dropzone is already initialized, destroy it
                                if (Dropzone.instances.length > 0) {
                                    Dropzone.instances.forEach((dz) => {
                                        if (dz.element === myDropzoneElement) {
                                            dz.destroy();
                                        }
                                    });
                                }

                                const myDropzone = new Dropzone("#my-dropzone", { url: "/API/Administration/UploadIntermentRequirement", autoProcessQueue: false, });
                                myDropzone.removeAllFiles(true);

                                Swal.fire({
                                    title: 'Success!',
                                    text: this.RequirementName + ' is successfully submitted.',
                                    icon: 'success',
                                    confirmButtonText: 'DONE',
                                    allowOutsideClick: false, // Disable clicking outside to close
                                    backdrop: true // Show backdrop
                                });
                            }
                            else {
                                appNotifier.Show('error', 'Interment Requirements', [response.data.Messages]);
                            }
                        }
                    });
            },
            //GoToWorkflow: function (id) {
            //    axios.get('/HeadOffice/Interment/EncryptText?text=' + id)
            //        .then(response => {
            //            window.location.href = "/HeadOffice/Interment/Workflow?Id=" + response.data + "&ProjectCode=" + this.TableFilterModel.Project;
            //        });
            //},
            GoToWorkflow: function (id, paNo) {
                window.location.href = "/HeadOffice/Interment/Workflow?Id=" + id + "&ProjectCode=" + this.TableFilterModel.Project + "&PurchaseAgreementNumber=" + paNo;
            },
            GetIntermentTimeSlot: function () {
                this.FinalSchedule.TimeSlot = "";
                this.FinalSchedule.StartTime = "";
                this.FinalSchedule.EndTime = "";

                var PickedDay = "DAYS_" + moment(this.FinalSchedule.IntermentDate).format('dddd').toString().toUpperCase();

                axios.get('../../api/Transaction/GetIntermentScehduleListByProjectDaysAvailability?projectCode=' + this.TableFilterModel.Project + '&daysId=' + '0' + '&days=' + PickedDay + '&selectedDate=' + this.FinalSchedule.IntermentDate)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            var timeSlot = [];
                            $.each(response.data, function (i, v) {
                                timeSlot.push({
                                    Id: v.Id,
                                    ProjectCode: v.ProjectCode,
                                    Day: v.Day,
                                    StartTime: v.StartTime,
                                    EndTime: v.EndTime,
                                    IsAvailable: v.IsAvailable,
                                    TimeStart: v.StartTime.substring(0, 2),
                                });
                            });

                            timeSlot.sort((a, b) => a.TimeStart - b.TimeStart);
                            this.TimeSlot = timeSlot;
                        }
                    });
            },
            GetSelectedTime: function () {
                var time = this.FinalSchedule.TimeSlot;
                var startTime;
                var endTime;
                $.each(this.TimeSlot, function (i, v) {
                    if (v.Id == time) {
                        time = v.StartTime + " - " + v.EndTime;
                        startTime = v.StartTime;
                        endTime = v.EndTime;
                        return false;
                    }
                });

                this.FinalSchedule.StartTime = startTime;
                this.FinalSchedule.EndTime = endTime;
            },
            ClearFinalSchedule: function () {
                var order = this.FinalSchedule.TimeSlot;
                this.FinalSchedule.AppointmentDate = "";
                this.FinalSchedule.IntermentDate = "";
                this.FinalSchedule.TimeSlot = "";
                this.FinalSchedule.Message = "";
                this.FinalSchedule.StartTime = "";
                this.FinalSchedule.EndTime = "";
            },
            ClearErrorModel: function () {
                this.ErrorModel.Remarks = "";
                this.ErrorModel.AppointmentDate = "";
                this.ErrorModel.IntermentDate = "";
                this.ErrorModel.TimeSlot = "";
                this.ErrorModel.Message = "";
            },
            ApproveIntermentBooking: function () {
                var validated = true;
                
                if (moment(this.FinalSchedule.IntermentDate) < moment(this.FinalSchedule.AppointmentDate)) {
                    appNotifier.Show('error', '', ['Appointment Date cannot be greater than Interment Date.']);
                    validated = false;
                }

                if (this.FinalSchedule.AppointmentDate == "") {
                    this.ErrorModel.AppointmentDate = 'Final Appointment Date is required';
                    validated = false;
                }
                else {
                    this.ErrorModel.AppointmentDate = '';
                }
                    

                if (this.FinalSchedule.IntermentDate == "") {
                    this.ErrorModel.IntermentDate = 'Final Interment Date is required';
                    validated = false;
                }
                else {
                    this.ErrorModel.IntermentDate = '';
                }
                    

                if (this.FinalSchedule.TimeSlot == "") {
                    this.ErrorModel.TimeSlot = 'Final Interment Time is required';
                    validated = false;
                }
                else {
                    this.ErrorModel.TimeSlot = '';
                }
                    

                if (this.FinalSchedule.Message == "") {
                    this.ErrorModel.Message = 'Instructions/Message To Client is required';
                    validated = false;
                }
                else {
                    this.ErrorModel.Message = '';
                }
                    

                if (this.SelectedIntermentAppointment.Remarks == "") {
                    this.ErrorModel.Remarks = 'Remarks is required';
                    validated = false;
                }
                else {
                    this.ErrorModel.Remarks = '';
                }

                if (validated) {
                    var param = {
                        IntermentSchedule: this.FinalSchedule,
                        IntermentAppointment: this.SelectedIntermentAppointment,
                        Status: this.SelectedIntermentStatus,
                    };

                    Swal.fire({
                        title: 'Warning!',
                        text: 'Are you sure do you want to approve this transaction?',
                        icon: 'warning',
                        confirmButtonColor: '#6bd098',
                        cancelButtonColor: '#ef8157',
                        confirmButtonText: 'YES',
                        cancelButtonText: 'NO',
                        allowOutsideClick: false, // Disable clicking outside to close
                        backdrop: true, // Show backdrop
                        showCancelButton: true, // Ensure this is set to true
                    }).then((result) => {
                        if (result.isConfirmed) {
                            axios.post('../../api/Administration/UpdateIntermentStatus', param)
                                .then(response => {
                                    if (response.data.IsSuccessful) {
                                        Swal.fire({
                                            title: 'Success!',
                                            text: 'You have successfully approved this transaction.',
                                            icon: 'success',
                                            confirmButtonText: 'DONE',
                                            allowOutsideClick: false, // Disable clicking outside to close
                                            backdrop: true // Show backdrop
                                        }).then((result) => {
                                            if (result.isConfirmed) {
                                                $('#intermentDetailsModal').modal('hide');
                                                this.GetAppointments();
                                            }
                                        });
                                    }
                                    else {
                                        appNotifier.Show('error', '', response.data.Messages);
                                    }
                                });
                        }
                        else {
                        }
                    });
                }
            },
        },
        mounted: function () {
            // Set up the client-side function to handle notifications
            const self = this;

            //LIVE NOTIFICATION
            // Connect to the SignalR hub
            var intermentHub = $.connection.intermentBookingHub;

            intermentHub.client.receiveNotification = function (groupName, IsSuccess, messageNotification) {
                if (IsSuccess) {
                    var messageNotifications = [messageNotification];
                    appNotifier.Show('primary', 'ANNOUNCEMENT', messageNotifications);
                    self.GetAppointments();
                }
            };

            // Start the connection
            $.connection.hub.start().done(function () {
                intermentHub.server.joinGroup("intermentAdmin");
                console.log("Connected to SignalR hub and joined interment admin group.");
            }).fail(function (err) {
                console.log("Could not connect: " + err);
            });

            this.GetProjectCodes();

            // Get current date
            const currentDate = new Date();
            const minDate = new Date(currentDate.getFullYear() - 100, currentDate.getMonth(), currentDate.getDate());
            const maxDate = new Date(currentDate.getFullYear() + 1, currentDate.getMonth(), currentDate.getDate());

            $('.datetimepicker').datepicker({
                minDate: minDate,
                maxDate: maxDate,
                defaultDate: new Date(),
                changeMonth: true,
                changeYear: true,
                yearRange: "c-100:c+1",
                dateFormat: "yy-mm-dd", // Set the date format to YYYY-MM-DD
            });
        }
    });

    //Javascript Outside Vue

    // Set the initial zoom level and dragging state
    let zoomLevel = 1.5;
    let pdfDoc = null;
    let pageNum = 1;
    let isDragging = false;
    let startX = 0, startY = 0;
    let offsetX = 0, offsetY = 0;
    const canvas = document.getElementById('pdfCanvas');
    const context = canvas.getContext('2d');

    // Render the PDF page with the current zoom level
    function renderPage(pageNum) {
        pdfDoc.getPage(pageNum).then(function (page) {
            const viewport = page.getViewport({ scale: zoomLevel });
            canvas.height = viewport.height;
            canvas.width = viewport.width;

            const renderContext = {
                canvasContext: context,
                viewport: viewport
            };
            page.render(renderContext);
        });
    }
    // Mouse event listeners for dragging
    canvas.addEventListener('mousedown', function (e) {
        isDragging = true;
        startX = e.clientX - offsetX;
        startY = e.clientY - offsetY;
        canvas.classList.add('grabbing'); // Change cursor to grabbing
    });
    window.addEventListener('mousemove', function (e) {
        if (isDragging) {
            offsetX = e.clientX - startX;
            offsetY = e.clientY - startY;
            canvas.style.transform = `translate(${offsetX}px, ${offsetY}px)`; // Move the canvas
        }
    });
    window.addEventListener('mouseup', function () {
        isDragging = false;
        canvas.classList.remove('grabbing'); // Reset cursor
    });
})

