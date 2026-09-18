sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/TextArea",
    "sap/m/Button",
    "sap/m/library",
    "sap/ui/core/util/Export",
    "sap/ui/core/util/ExportTypeCSV",
    "sap/m/MessageBox"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, Dialog, Label, Text, TextArea, Button, MobileLibrary, Export, ExportTypeCSV, MessageBox) {
        "use strict";
        var slectedRowIndex, excelContent, oViewModel, that, MainData, oBackEndModel, saveEvent, oFormatDate, sPernr, aFiltersCompny, sReqId, FYBeg, FYEnd, dropdownModelCompny, TotalPurchaseValue, rejectModel, oModle;
        return Controller.extend("zasliabreq.controller.Shares", {
            onInit: function () {
                // IOS Device Submit and Cancel Button handling
                var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

                if (isIOS) {
                    var oToolbar = this.byId("idFooterToolbar");
                    if (oToolbar) {
                        oToolbar.removeAllContent();

                        var oHBox = new sap.m.HBox({
                            justifyContent: "Center",
                            width: "100%",
                            items: [
                                new sap.m.Button({
                                    text: "Back",
                                    type: "Accept",
                                    id: "idBack",
                                    icon: "sap-icon://close-command-field",
                                    visible: true,
                                    press: this.onPressBack.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Reject Reason",
                                    type: "Reject",
                                    visible: "{oModle>/rejected}",
                                    press: this.onPressRejectReason.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "{= ${oModle>/sEvent} === false ? 'Next' : 'Save and Next'}",
                                    type: "Accept",
                                    id: "idNext",
                                    icon: "sap-icon://open-command-field",
                                    visible: true,
                                    press: this.onPressNext.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });

                        oToolbar.addContent(oHBox);
                    }
                }
                this.getOwnerComponent().getRouter().getRoute('Shares').attachPatternMatched(this._onObjectMatched, this);
                jQuery.sap.require("sap.m.MessageBox");
            },
            onAttachItemOpen: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("oViewModel").getObject();
                window.open(obj.URI);
            },


            onPressRejectReason: function () {
                if (this.dialogFragment != undefined) {
                    this.dialogFragment.destroy();
                }

                //  if (!this.dialogFragment) {
                this.dialogFragment = sap.ui.xmlfragment("zasliabreq.fragments.RejectReason", this);
                sap.ui.getCore().byId("cancelBtn").attachPress(function () {
                    this.dialogFragment.close();
                    this.dialogFragment.destroy();
                }.bind(this));
                // }

                this.dialogFragment.attachAfterClose(function () {
                    this.destroy(); // view is destroyed as a video plays inside
                });
                this.dialogFragment.open();

            },

            _fGetGlobalDataSuccess: function (oData) {

                sap.ui.core.BusyIndicator.hide();
                that.getOwnerComponent("Shares").getModel("oGlobalModel").setData(oData);
                that.getOwnerComponent("Shares").getModel("oGlobalModel").setDefaultBindingMode("TwoWay");

                oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "dd/MM/yyyy",
                });
                MainData = that.getOwnerComponent("Shares").getModel("oGlobalModel");

                for (var i = 0; i < MainData.oData.Shares.results.length; i++) {

                    oData.Shares.results[i].PurchaseDate = oFormatDate.format(oData.Shares.results[i].PurchaseDate);
                }

                if (oData.Shares.results.length > 0) {
                    if (oData.Shares.results[0].Status === "R") {
                        rejectModel.setData({
                            rejectReason: oData.Shares.results[0].ApproverComments.split("-")[1],
                            date: oData.Shares.results[0].ApproverComments.split("-")[0]
                        });
                        sap.ui.getCore().setModel(rejectModel, "rejectModel");
                        that.getView().getModel("oModle").setProperty("/rejected", true);
                    }

                    else if ((oData.Shares.results[0].Status === "A")) {
                        that.getView().getModel("oModle").setProperty("/setVisible", false);
                        that.getView().getModel("oModle").setProperty("/setUnvisible", true);
                        that.getView().getModel("oModle").setProperty("/rejected", false);
                    }
                    if (oData.Status === "P") {
                        that.getView().getModel("oModle").setProperty("/setVisible", false);
                        that.getView().getModel("oModle").setProperty("/setUnvisible", true);
                    }
                    else if ((oData.Status === "A") || (oData.Status === "A1") || (oData.Status === "A2") || (oData.Status === "S")) {
                        that.getView().getModel("oModle").setProperty("/setVisible", false);
                        that.getView().getModel("oModle").setProperty("/setUnvisible", true);
                    }
                } else {
                    if (oData.Status === "P") {
                        that.getView().getModel("oModle").setProperty("/setVisible", false);
                        that.getView().getModel("oModle").setProperty("/setUnvisible", true);
                    }
                    else if ((oData.Status === "A") || (oData.Status === "A1") || (oData.Status === "A2") || (oData.Status === "S")) {
                        that.getView().getModel("oModle").setProperty("/setVisible", false);
                        that.getView().getModel("oModle").setProperty("/setUnvisible", true);
                    }
                }
                oViewModel = new sap.ui.model.json.JSONModel(MainData.oData);
                that.getView().setModel(oViewModel, "oViewModel");
                oViewModel.setDefaultBindingMode("TwoWay");
            },
            onInstructionPopup: function () {

                MessageBox.information('1.All share transactions (purchase/sale) made during the year shall be mentioned including shares which are held as on date of filing the statement. \n 2. Prices should not be updated if shares are held years together. \n 3. Market Prices at the time of transactions should only be quoted. \n 4. Scrip wise data should be submitted. \n 5. Incase of �SALE� of already acquired Shares , then modify existing entry by changing the field name �Select Sale/Purchase � as SALE, enter � Sale Value of Each Share/Unit� to calculate Profit or Loss and update.', {
                    title: "Important Instructions"
                });

            },

            //Payload Attachment
            onAttachmentPress: function (oEvent) {
                saveEvent = true;
                oModle.setProperty("/sEvent", saveEvent);

                var oUploadCollection = oEvent.getSource();
                // Header Token
                var oCustomerHeaderToken = new sap.m.UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: "securityTokenFromModel"
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);

                //files with same name - not allowed
                var fileContent = oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
                var uploadedFileNam = fileContent.name;
                var UI_items = oEvent.getSource().getItems();
                for (var a = 0; a < UI_items.length; a++) {
                    if (uploadedFileNam == UI_items[a].getFileName()) {
                        var msg = "Files cannot be uploaded with same name. Please rename the file and try uploading again";
                        MessageBox.success(msg, {
                            title: "Information"
                        });
                        oEvent.getSource().removeItem(a);
                        return;
                    }
                }

                sap.m.MessageToast.show("File Selected");
                // For Files to base64 string array-----
                //	var j = 0;
                //	var filedata = [];
                excelContent = [];
                that = this;
                if (window.File && window.FileReader && window.FileList && window.Blob) {
                    // var viewId = this.getView().getId();
                    // var b = document.getElementById(viewId + "--UploadCollection");
                    //	b.addEventListener('change', handleFileSelect, false);
                    this.handleFileSelect(oEvent);
                } else {
                    //alert('The File APIs are not fully supported in this browser.');
                }
            },

            handleFileSelect: function (evt) {
                var ftype1;
                var filedata = [];
                var j = 0;
                //	var files = evt.target.files;
                var files = evt.getParameters().files;
                for (var i = 0; i < files.length; i++) {
                    var file = files[i];
                    var reader = new FileReader();
                    var Linum = j;
                    /*	var fname = files.item(name).name;
                        var fileName = files.item(name).name;
                        var ftype = files.item(name).type;*/
                    var fname = file.name;
                    var ftype = file.type;

                    if (ftype === "image/jpeg") {
                        ftype1 = "image/jpg";

                    } else if (ftype === "application/kswps") {
                        ftype1 = ".PDF";
                    } else {
                        ftype1 = ftype;
                    }
                    reader.onload = function (readerEvt) {
                        var binaryString;
                        if (!readerEvt) {
                            binaryString = reader.content;
                        } else {
                            binaryString = readerEvt.target.result;
                        }
                        var base64 = btoa(binaryString);
                        var xfdata = {
                            RequestId: sReqId,
                            Pernr: sPernr,
                            Screen: "Shares",
                            FileName: fname.toString(),
                            MimeType: ftype1.toString(),
                            Value: base64

                        };
                        filedata.push(xfdata);
                        excelContent.push(filedata);
                        oViewModel.oData.Attachment.results.push(xfdata);
                    };
                    if (FileReader.prototype.readAsBinaryString === undefined) {
                        FileReader.prototype.readAsBinaryString = function (
                            fileData) {
                            var binary = "";
                            var pt = this;
                            var reader = new FileReader();
                            reader.onload = function (readerEvt) {
                                var bytes = new Uint8Array(
                                    reader.result);
                                var length = bytes.byteLength;
                                for (var i = 0; i < length; i++) {
                                    binary += String.fromCharCode(bytes[i]);
                                }
                                pt.content = binary;
                                $(pt).trigger('onload');
                            };
                            reader.readAsArrayBuffer(fileData);
                            excelContent.push(filedata);
                            //		var fileName = filedata[0].Fname;

                        };
                    }
                    reader.readAsBinaryString(file);
                    j = j + 1;

                }
            },

            _onObjectMatched: function (oEvent) {

                this.OnPressCancel();
                this.onInstructionPopup();
                saveEvent = false;
                sap.ui.core.BusyIndicator.show();
                that = this;
                this.getView().byId("idPurDate").setMinDate(new Date(1900, 0, 1));
                this.getView().byId("idPurDate").setMaxDate(new Date);
                this.getView().byId("idPurDate").setInitialFocusedDateValue(new Date());
                oBackEndModel = this.getOwnerComponent().getModel("oDataModel");
                sPernr = (oEvent.getParameter('arguments').sPernr).toString();
                sReqId = (oEvent.getParameter('arguments').sReqId).toString();
                FYBeg = (oEvent.getParameter('arguments').sBegda).toString();
                FYEnd = (oEvent.getParameter('arguments').sEndda).toString();


                //to handle visibility if Status is approved 
                oModle = new sap.ui.model.json.JSONModel();
                oModle.setData([]);
                this.getView().setModel(oModle, "oModle");

                oModle.setProperty("/sEvent", saveEvent);

                this.getView().getModel("oModle").setProperty("/setVisible", true);
                this.getView().getModel("oModle").setProperty("/setUnvisible", false);
                this.getView().getModel("oModle").setProperty("/rejected", false);

                rejectModel = new sap.ui.model.json.JSONModel();
                rejectModel.setData([]);
                this.getView().setModel(rejectModel, "rejectModel");

                oBackEndModel.read("/HeaderSet(Pernr='" + sPernr + "',ChildEntity='Shares',LastYear=false,FYBegda=datetime'" + FYBeg + "',FYEndda=datetime'" + FYEnd + "')", {
                    urlParameters: {
                        "$expand": "Article,CreditCard,Deposit,FamilyLiability,Insurance,Attachment,Jewellery,LandBuilding,LoanLiability,OtherSources,Shares,Spouse,Vehicle,Summary"
                    },
                    success: (that._fGetGlobalDataSuccess),
                    error: (that._fBackEndInvocationError)
                });

                // var oModelProfitLoss = new sap.ui.model.json.JSONModel();
                // oModelProfitLoss.setData([]);
                // this.getView().setModel(oModelProfitLoss, "oModelProfitLoss");


                var FiltersPL = [];
                FiltersPL.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                FiltersPL.push(new sap.ui.model.Filter("Entity", sap.ui.model.FilterOperator.EQ, "OpeningPosition"));

                oBackEndModel.read("/ProfitLossCalcSet", {
                    filters: FiltersPL,
                    success: function (oData) {

                        sap.ui.core.BusyIndicator.hide();

                        that.getView().byId("idOpenBal").setValue(oData.results[0].Value1);
                        that.getView().byId("idClosingPosition").setValue(oData.results[0].Value4);

                    },
                    error: (that._fBackEndInvocationError)
                });

                var dropdownModelCoApp = new sap.ui.model.json.JSONModel();
                dropdownModelCoApp.setData([]);
                this.getView().setModel(dropdownModelCoApp, "dropdownModelCoApp");

                var dropdownModelSelf = new sap.ui.model.json.JSONModel();
                dropdownModelSelf.setData([]);
                this.getView().setModel(dropdownModelSelf, "dropdownModelSelf");

                var dropdownModelSource = new sap.ui.model.json.JSONModel();
                dropdownModelSource.setData([]);
                this.getView().setModel(dropdownModelSource, "dropdownModelSource");

                var dropdownModelType = new sap.ui.model.json.JSONModel();
                dropdownModelType.setData([]);
                this.getView().setModel(dropdownModelType, "dropdownModelType");

                var dropdownModelSource = new sap.ui.model.json.JSONModel();
                dropdownModelSource.setData([]);
                this.getView().setModel(dropdownModelSource, "dropdownModelSource");

                dropdownModelCompny = new sap.ui.model.json.JSONModel();
                dropdownModelCompny.setData([]);
                this.getView().setModel(dropdownModelCompny, "dropdownModelCompny");

                var aFiltersSources = [];
                aFiltersSources.push(new sap.ui.model.Filter("Entity", sap.ui.model.FilterOperator.EQ, "Source"));
                aFiltersSources.push(new sap.ui.model.Filter("FieldName", sap.ui.model.FilterOperator.EQ, "Source"));

                var aFilters2 = [];
                aFilters2.push(new sap.ui.model.Filter("Entity", sap.ui.model.FilterOperator.EQ, "Shares"));
                aFilters2.push(new sap.ui.model.Filter("FieldName", sap.ui.model.FilterOperator.EQ, "SelfFamMember"));


                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Entity", sap.ui.model.FilterOperator.EQ, "Shares"));
                aFilters.push(new sap.ui.model.Filter("FieldName", sap.ui.model.FilterOperator.EQ, "CorelatedApplicant"));

                var aFiltersType = [];
                aFiltersType.push(new sap.ui.model.Filter("Entity", sap.ui.model.FilterOperator.EQ, "Shares"));
                aFiltersType.push(new sap.ui.model.Filter("FieldName", sap.ui.model.FilterOperator.EQ, "SecurityType"));

                aFiltersCompny = [];
                aFiltersCompny.push(new sap.ui.model.Filter("Entity", sap.ui.model.FilterOperator.EQ, "Shares"));
                aFiltersCompny.push(new sap.ui.model.Filter("FieldName", sap.ui.model.FilterOperator.EQ, "CompanyName"));

                oBackEndModel.read("/DropDownListSet", {
                    filters: aFilters,
                    success: function (oData) {

                        sap.ui.core.BusyIndicator.hide();
                        that.getView().getModel("dropdownModelCoApp").setData(oData.results);
                    },
                    error: (that._fBackEndInvocationError)
                });

                oBackEndModel.read("/DropDownListSet", {
                    filters: aFilters2,
                    success: function (oData) {

                        sap.ui.core.BusyIndicator.hide();
                        that.getView().getModel("dropdownModelSelf").setData(oData.results);
                    },
                    error: (that._fBackEndInvocationError)
                });

                oBackEndModel.read("/DropDownListSet", {
                    filters: aFiltersSources,
                    success: function (oData) {

                        sap.ui.core.BusyIndicator.hide();
                        that.getView().getModel("dropdownModelSource").setData(oData.results);
                    },
                    error: (that._fBackEndInvocationError)
                });
                oBackEndModel.read("/DropDownListSet", {
                    filters: aFiltersType,
                    success: function (oData) {

                        sap.ui.core.BusyIndicator.hide();
                        that.getView().getModel("dropdownModelType").setData(oData.results);
                    },
                    error: (that._fBackEndInvocationError)
                });

                oBackEndModel.read("/DropDownListSet", {
                    filters: aFiltersCompny,
                    success: function (oData) {

                        sap.ui.core.BusyIndicator.hide();
                        that.getView().getModel("dropdownModelCompny").setData(oData.results);
                    },
                    error: (that._fBackEndInvocationError)
                });


            },
            _fBackEndInvocationError: function (oData) {

                sap.ui.core.BusyIndicator.hide();
                var sMsg;
                if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = oData.responseText;
                }
                sap.m.MessageBox.error(sMsg);
            },


            calculateTotalPurValue: function () {

                var ShareType;
                var purValue = Number(this.byId('idPurVal').getValue());
                var numShares = Number(this.byId('idNoShare').getValue());
                this.byId('idTotPurVal').setValue(Number(purValue * numShares))
                if (this.byId('idSalePurchase').getSelectedKey() === "Sale") {
                    ShareType = "Sale"
                }
                if (this.byId('idSalePurchase').getSelectedKey() === "Purchase") {
                    ShareType = "Purchase"
                }
                var totalPurSaleVal = this.getView().byId('idTotPurVal').getValue();

                var aFiltersclosing = [];
                aFiltersclosing.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                aFiltersclosing.push(new sap.ui.model.Filter("Entity", sap.ui.model.FilterOperator.EQ, "OpeningPosition"));
                aFiltersclosing.push(new sap.ui.model.Filter("Property1", sap.ui.model.FilterOperator.EQ, ShareType));
                aFiltersclosing.push(new sap.ui.model.Filter("Property2", sap.ui.model.FilterOperator.EQ, totalPurSaleVal));

                oBackEndModel.read("/ProfitLossCalcSet", {
                    filters: aFiltersclosing,
                    success: function (oData) {
                        sap.ui.core.BusyIndicator.hide();
                        that.getView().byId("idClosingPosition").setValue(oData.results[0].Value4);

                    },
                    error: (that._fBackEndInvocationError)
                });


            },

            onSideNavigationSelect: function () {

                var selectedView = this.getView().byId("sideNavigation").getSelectedKey();
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo(selectedView, {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },

            onChangeSalePur: function () {

                var seleteditem = this.byId('idSalePurchase').getSelectedKey();
                if (seleteditem === "Sale") {
                    //   var drpData = this.getView().getModel("dropdownModelCompny").getData()[0].Value;
                    this.byId('idLblProfitLoss').setVisible(true);
                    this.byId('idProfitLoss').setVisible(true);
                    this.byId('idLblSaleCompny').setVisible(true);
                    this.byId('idCmbxCompName').setVisible(true);
                    this.byId('idLblCompny').setVisible(false);
                    this.byId('idCompName').setVisible(false);
                    this.byId('idSource').setVisible(false); //(07.07.2023) Added as they need it based on selection.
                    this.byId('idCompName').setValue("");

                }
                else if (seleteditem === "Purchase") {
                    this.byId('idLblProfitLoss').setVisible(false);
                    this.byId('idProfitLoss').setVisible(false);
                    this.byId('idLblSaleCompny').setVisible(false);
                    this.byId('idCmbxCompName').setVisible(false);
                    this.byId('idCmbxCompName').setSelectedKey("");
                    this.byId('idLblCompny').setVisible(true);
                    this.byId('idCompName').setVisible(true);
                    this.byId('idSource').setVisible(true); //(07.07.2023) Added as they need it based on selection.
                    this.byId('idProfitLoss').setValue("");
                }
            },

            calculateProfitLoss: function (oEvent) {

                if (this.byId('idSalePurchase').getSelectedKey() === "Sale") {
                    var drpData = this.getView().getModel("dropdownModelCompny").getData();
                    var numShares = Number(this.byId('idNoShare').getValue());
                    var slectedKey = this.byId('idCmbxCompName').getSelectedKey();
                    var sp = Number(this.getView().byId("idTotPurVal").getValue()); //same id used for Sale/Purchase
                    var total
                    for (var i = 0; i <= drpData.length; i++) {
                        if (slectedKey === drpData[i].Value) {
                            TotalPurchaseValue = drpData[i].DepFieldValue;
                            break;
                        }
                    }

                    var aFiltersProfitLoss = [];
                    aFiltersProfitLoss.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                    aFiltersProfitLoss.push(new sap.ui.model.Filter("Entity", sap.ui.model.FilterOperator.EQ, "Shares"));
                    aFiltersProfitLoss.push(new sap.ui.model.Filter("Property1", sap.ui.model.FilterOperator.EQ, slectedKey));
                    aFiltersProfitLoss.push(new sap.ui.model.Filter("Property2", sap.ui.model.FilterOperator.EQ, numShares));

                    oBackEndModel.read("/ProfitLossCalcSet", {
                        filters: aFiltersProfitLoss,
                        success: function (oData) {

                            sap.ui.core.BusyIndicator.hide();

                            var PurchaseVal = Number(oData.results[0].Value1);
                            var ProfitLoss = Number(sp - PurchaseVal);
                            that.getView().byId("idProfitLoss").setValue(ProfitLoss);

                        },
                        error: (that._fBackEndInvocationError)
                    });
                }
            },

            onOthersSelect: function () {
                var seleteditem = this.byId('idtypeSecurity').getSelectedKey();
                if (seleteditem === "Others" || seleteditem === "Other") {
                    this.byId('idothers').setVisible(true);
                }
                else {
                    this.byId('idothers').setVisible(false);
                }

            },



            onSameLastYearPressed: function () {

                sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/HeaderSet(Pernr='" + sPernr + "',ChildEntity='Shares',LastYear=true,FYBegda=datetime'" + FYBeg + "',FYEndda=datetime'" + FYEnd + "')", {
                    urlParameters: {
                        "$expand": "Shares"
                    },
                    success: (that._fGetLastyrDataSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },
            _fGetLastyrDataSuccess: function (oData) {
                saveEvent = true;
                oModle.setProperty("/sEvent", saveEvent);

                sap.ui.core.BusyIndicator.hide();
                for (var i = 0; i < oData.Shares.results.length; i++) {

                    oData.Shares.results[i].PurchaseDate = oFormatDate.format(oData.Shares.results[i].PurchaseDate);
                }
                that.getView().getModel("oViewModel").setData(oData);
                oViewModel.refresh();
                oViewModel.updateBindings()
                MainData = that.getView().getModel("oViewModel");
            },

            onSourceFundSelect: function (oEvent) {

                var seleteditem = this.byId('idSource').getSelectedKey();
                if (seleteditem === "Others" || seleteditem === "Other") {
                    this.byId('idotherFundsources').setVisible(true);
                }
                else {
                    this.byId('idotherFundsources').setVisible(false);
                }
            },

            onPressAdd: function () {

                saveEvent = true;
                oModle.setProperty("/sEvent", saveEvent);

                if (
                    this.byId('idSalePurchase').getSelectedKey() !== "" &&
                    this.byId('idOpenBal').getValue() !== "" &&
                    this.byId('idtypeSecurity').getSelectedKey() !== "" &&
                    this.byId('idPurDate').getValue() !== "" &&
                    this.byId('idNoShare').getValue() !== "" &&
                    this.byId('idDesc').getValue() !== "" &&

                    this.byId('idHeldName').getSelectedKey() !== "" &&
                    this.byId('idPurVal').getValue() !== "" &&
                    this.byId('idTotPurVal').getValue() !== "" &&
                    // this.byId('idSource').getSelectedKey() !== "" && //(07.07.2023) Commented as they need it based on selection.

                    this.byId('idApplicant').getSelectedKey() !== "" &&
                    this.byId('idIsDealing').getSelectedKey() !== "" &&
                    this.byId('idClosingPosition').getValue() !== ""
                ) {
                    if (this.byId('idothers').getVisible() === true && this.byId('idothers').getValue() === "") {
                        sap.m.MessageToast.show("Enter Other value");
                    }
                    else if (this.byId('idCompName').getValue() === "" && this.byId('idCompName').getVisible() === true) {
                        sap.m.MessageToast.show("Enter Company Name");
                    }
                    else if (this.byId('idCmbxCompName').getSelectedKey() === "" && this.byId('idCmbxCompName').getVisible() === true) {
                        sap.m.MessageToast.show("Enter Company Name");
                    }


                    else if (this.byId('idotherFundsources').getVisible() === true && this.byId('idotherFundsources').getValue() === "") {
                        sap.m.MessageToast.show("Enter Other sources of funds");
                    }

                    else {

                        if (this.byId('idSalePurchase').getSelectedKey() === "Sale") {
                            var CompanyName = this.byId('idCmbxCompName').getSelectedKey();
                        }
                        if (this.byId('idSalePurchase').getSelectedKey() === "Purchase") {
                            var CompanyName = this.byId('idCompName').getValue();
                        }

                        oViewModel.oData.Shares.results.push({
                            ShareType: this.byId('idSalePurchase').getSelectedKey(),
                            OpeningBalanceFy: this.byId('idOpenBal').getValue(),
                            SecurityType: this.byId('idtypeSecurity').getSelectedKey(),
                            OtherSecurity: this.byId('idothers').getValue(),
                            PurchaseDate: oFormatDate.format(this.byId('idPurDate').getDateValue()),
                            NoOfShares: this.byId('idNoShare').getValue(),
                            ShareDescrip: this.byId('idDesc').getValue(),
                            CompanyName: CompanyName,

                            SelfFamMember: this.byId('idHeldName').getSelectedKey(),
                            EachShareValue: this.byId('idPurVal').getValue(),
                            TotShareValue: this.byId('idTotPurVal').getValue(),
                            FundsSource: this.byId('idSource').getSelectedKey(),
                            OtherSource: this.byId('idotherFundsources').getValue(),
                            CorelatedApplicant: this.byId('idApplicant').getSelectedKey(),
                            AppPresentFuture: this.byId('idIsDealing').getSelectedKey(),
                            SaleProfitLoss: this.byId('idProfitLoss').getValue(),
                            ClosingPosShare: this.byId('idClosingPosition').getValue(),
                            Pernr: sPernr,
                            Begda: null,
                            Endda: null,
                            Seqno: null,
                            Status: "",
                            StatusText: "",
                            ApproverComments: "",
                            Waers: "INR"
                        });



                        oViewModel.refresh();
                        oViewModel.updateBindings()
                        this.resetForm();

                        //create call to update calculated values 

                        for (var i = 0; i < MainData.oData.Shares.results.length; i++) {
                            var dateParts = MainData.oData.Shares.results[i].PurchaseDate.split("/");
                            var MfgDateInput = new Date(+dateParts[2], dateParts[1] - 1, +dateParts[0]);

                            var sMonth = Number(MfgDateInput.getMonth()) + 1;
                            var formattedDate = MfgDateInput.getFullYear() + "-" + sMonth.toString() + "-" + MfgDateInput.getDate() + "T05:30:00";


                            var reqDate = oFormatDate.parse(formattedDate);


                            MainData.oData.Shares.results[i].PurchaseDate = new Date(reqDate);

                            if (MainData.oData.Shares.results[i].ShareType === "Purchase") {

                                MainData.oData.Shares.results[i].SaleProfitLoss = null;
                            }
                        }


                        MainData.oData.Status = "D";
                        MainData.oData.ChildEntity = "Shares";
                        MainData.oData.Reqid = sReqId;

                        oBackEndModel.create("/HeaderSet", MainData.oData, {
                            success: function (oData) {

                                sap.ui.core.BusyIndicator.hide();
                                sap.m.MessageBox.success("Data Saved Successfully as Draft");
                                that._fGetGlobalDataSuccess(oData);
                                oBackEndModel.read("/DropDownListSet", {
                                    filters: aFiltersCompny,
                                    success: function (oData) {

                                        sap.ui.core.BusyIndicator.hide();
                                        that.getView().getModel("dropdownModelCompny").setData(oData.results);
                                    },
                                    error: (that._fBackEndInvocationError)
                                });
                                oViewModel.refresh();
                                oViewModel.updateBindings();
                            },

                            error: (that._fBackEndInvocationError)
                        });

                    }

                }
                else {
                    sap.m.MessageToast.show("Please fill all the mandatory fields");
                }

            },
            onPressUpdate: function (oEvent) {

                saveEvent = true;
                oModle.setProperty("/sEvent", saveEvent);

                if (
                    this.byId('idSalePurchase').getSelectedKey() !== "" &&
                    this.byId('idOpenBal').getValue() !== "" &&
                    this.byId('idtypeSecurity').getSelectedKey() !== "" &&
                    this.byId('idPurDate').getValue() !== "" &&
                    this.byId('idNoShare').getValue() !== "" &&
                    this.byId('idDesc').getValue() !== "" &&

                    this.byId('idHeldName').getSelectedKey() !== "" &&
                    this.byId('idPurVal').getValue() !== "" &&
                    this.byId('idTotPurVal').getValue() !== "" &&
                    // this.byId('idSource').getSelectedKey() !== "" && //(07.07.2023) Commented as they need it based on selection.

                    this.byId('idApplicant').getSelectedKey() !== "" &&
                    this.byId('idIsDealing').getSelectedKey() !== "" &&
                    this.byId('idClosingPosition').getValue() !== ""
                ) {
                    if (this.byId('idothers').getVisible() === true && this.byId('idothers').getValue() === "") {
                        sap.m.MessageToast.show("Enter Other value");
                    }
                    else if (this.byId('idCompName').getValue() === "" && this.byId('idCompName').getVisible() === true) {
                        sap.m.MessageToast.show("Enter Company Name");
                    }
                    else if (this.byId('idCmbxCompName').getSelectedKey() === "" && this.byId('idCmbxCompName').getVisible() === true) {
                        sap.m.MessageToast.show("Enter Company Name");
                    }

                    else if (this.byId('idotherFundsources').getVisible() === true && this.byId('idotherFundsources').getValue() === "") {
                        sap.m.MessageToast.show("Enter Other sources of funds");
                    }

                    else {
                        oViewModel.oData.Shares.results[slectedRowIndex].ShareType = this.byId('idSalePurchase').getSelectedKey();
                        oViewModel.oData.Shares.results[slectedRowIndex].OpeningBalanceFy = this.byId('idOpenBal').getValue();
                        oViewModel.oData.Shares.results[slectedRowIndex].SecurityType = this.byId('idtypeSecurity').getSelectedKey();
                        oViewModel.oData.Shares.results[slectedRowIndex].OtherSecurity = this.byId('idothers').getValue();
                        oViewModel.oData.Shares.results[slectedRowIndex].PurchaseDate = oFormatDate.format(this.byId('idPurDate').getDateValue());
                        oViewModel.oData.Shares.results[slectedRowIndex].NoOfShares = this.byId('idNoShare').getValue();
                        oViewModel.oData.Shares.results[slectedRowIndex].ShareDescrip = this.byId('idDesc').getValue();
                        if (this.byId('idSalePurchase').getSelectedKey() === "Sale") {
                            oViewModel.oData.Shares.results[slectedRowIndex].CompanyName = this.byId('idCmbxCompName').getSelectedKey();
                        }
                        if (this.byId('idSalePurchase').getSelectedKey() === "Purchase") {
                            oViewModel.oData.Shares.results[slectedRowIndex].CompanyName = this.byId('idCompName').getValue();
                        }

                        oViewModel.oData.Shares.results[slectedRowIndex].SelfFamMember = this.byId('idHeldName').getSelectedKey();
                        oViewModel.oData.Shares.results[slectedRowIndex].EachShareValue = this.byId('idPurVal').getValue();
                        oViewModel.oData.Shares.results[slectedRowIndex].TotShareValue = this.byId('idTotPurVal').getValue();
                        oViewModel.oData.Shares.results[slectedRowIndex].FundsSource = this.byId('idSource').getSelectedKey();
                        oViewModel.oData.Shares.results[slectedRowIndex].OtherSource = this.byId('idotherFundsources').getValue();
                        oViewModel.oData.Shares.results[slectedRowIndex].CorelatedApplicant = this.byId('idApplicant').getSelectedKey();
                        oViewModel.oData.Shares.results[slectedRowIndex].AppPresentFuture = this.byId('idIsDealing').getSelectedKey();
                        oViewModel.oData.Shares.results[slectedRowIndex].SaleProfitLoss = this.byId('idProfitLoss').getValue();
                        oViewModel.oData.Shares.results[slectedRowIndex].ClosingPosShare = this.byId('idClosingPosition').getValue();
                        oViewModel.refresh();
                        oViewModel.updateBindings()
                        this.resetForm();

                        //create call to update calculated values 

                        for (var i = 0; i < MainData.oData.Shares.results.length; i++) {
                            var dateParts = MainData.oData.Shares.results[i].PurchaseDate.split("/");
                            var MfgDateInput = new Date(+dateParts[2], dateParts[1] - 1, +dateParts[0]);

                            var sMonth = Number(MfgDateInput.getMonth()) + 1;
                            var formattedDate = MfgDateInput.getFullYear() + "-" + sMonth.toString() + "-" + MfgDateInput.getDate() + "T05:30:00";


                            var reqDate = oFormatDate.parse(formattedDate);


                            MainData.oData.Shares.results[i].PurchaseDate = new Date(reqDate);

                            if (MainData.oData.Shares.results[i].ShareType === "Purchase") {

                                MainData.oData.Shares.results[i].SaleProfitLoss = null;
                            }
                        }


                        MainData.oData.Status = "D";
                        MainData.oData.ChildEntity = "Shares";
                        MainData.oData.Reqid = sReqId;

                        oBackEndModel.create("/HeaderSet", MainData.oData, {

                            success: function (oData) {

                                sap.ui.core.BusyIndicator.hide();
                                sap.m.MessageBox.success("Data Saved Successfully as Draf");
                                that._fGetGlobalDataSuccess(oData);
                                oBackEndModel.read("/DropDownListSet", {
                                    filters: aFiltersCompny,
                                    success: function (oData) {

                                        sap.ui.core.BusyIndicator.hide();
                                        that.getView().getModel("dropdownModelCompny").setData(oData.results);
                                    },
                                    error: (that._fBackEndInvocationError)
                                });
                                oViewModel.refresh();
                                oViewModel.updateBindings();
                            },
                            error: (that._fBackEndInvocationError)
                        });
                    }

                }
                else {
                    sap.m.MessageToast.show("Please fill the mandatory fields");
                }
            },


            resetForm: function () {
                this.byId('idSalePurchase').setSelectedKey("");
                // this.byId('idOpenBal').setValue("");
                this.byId('idtypeSecurity').setSelectedKey("");
                this.byId('idothers').setValue("");
                this.byId('idPurDate').setValue("");
                this.byId('idNoShare').setValue("");
                this.byId('idDesc').setValue("");
                this.byId('idCompName').setValue("");
                this.byId('idCmbxCompName').setSelectedKey("");
                this.byId('idCmbxCompName').setVisible(false);
                this.byId('idHeldName').setSelectedKey("");
                this.byId('idPurVal').setValue("");
                this.byId('idTotPurVal').setValue("");
                this.byId('idSource').setSelectedKey("");
                this.byId('idotherFundsources').setValue("");
                this.byId('idotherFundsources').setVisible(false);
                this.byId('idApplicant').setSelectedKey("");
                this.byId('idIsDealing').setSelectedKey("");
                this.byId('idProfitLoss').setValue("");
                this.byId('idProfitLoss').setVisible(false);
                //   this.byId('idClosingPosition').setValue("");

            },

            onDeleteItem: function (oEvent) {

                saveEvent = true;
                oModle.setProperty("/sEvent", saveEvent);


                // var deleteRecord = oEvent.getSource().getParent().getParent().getSelectedItem();
                // if (deleteRecord === null) {
                //     sap.m.MessageToast.show("Please select any row to delete");
                // } else {
                //     var rowNumber = deleteRecord.sId.split("-")[deleteRecord.sId.split("-").length - 1];
                //     oViewModel.oData.Shares.results.splice(rowNumber, 1); //removing 1 record from i th index.
                //     oViewModel.refresh();
                //     oViewModel.updateBindings();

                // }

                //Changes done on 24/05/2023
                var deleteRecord = that.getView().byId("idTable").getSelectedItem();
                if (deleteRecord === null) {
                    sap.m.MessageToast.show("Please select any row to delete");
                } else {
                    var rowNumber = deleteRecord.getBindingContextPath().split("/")[deleteRecord.getBindingContextPath().split("/").length - 1];
                    oViewModel.oData.Shares.results.splice(rowNumber, 1); //removing 1 record from i th index.
                    oViewModel.refresh();
                    oViewModel.updateBindings();
                }

            },




            handleModifySharesItem: function (oEvent) {
                saveEvent = true;
                oModle.setProperty("/sEvent", saveEvent);

                if (oEvent.getSource().getParent().getParent().getSelectedItem() != null) {
                    //  slectedRowIndex = oEvent.getSource().getParent().getParent().getSelectedItem().sId.split("-")[8];
                    var selectedRowItems = oEvent.getSource().getParent().getParent().getSelectedItem().getCells();
                    //  oEvent.getSource().getParent().getParent().getSelectedItem().getCells()[0].getValue()

                    this.byId('idSalePurchase').setSelectedKey(selectedRowItems[0].getValue());
                    this.byId('idOpenBal').setValue(selectedRowItems[1].getValue());
                    this.byId('idtypeSecurity').setSelectedKey(selectedRowItems[2].getValue());
                    this.byId('idothers').setValue(selectedRowItems[3].getValue());
                    this.byId('idPurDate').setValue(selectedRowItems[4].getValue());
                    this.byId('idNoShare').setValue(selectedRowItems[5].getValue());
                    this.byId('idDesc').setValue(selectedRowItems[6].getValue());
                    if (this.byId('idSalePurchase').getSelectedKey() === "Sale") {
                        this.byId('idCmbxCompName').setSelectedKey(selectedRowItems[7].getValue());
                    }
                    if (this.byId('idSalePurchase').getSelectedKey() === "Purchase") {
                        this.byId('idCompName').setValue(selectedRowItems[7].getValue());
                    }

                    this.byId('idHeldName').setSelectedKey(selectedRowItems[8].getValue());
                    this.byId('idPurVal').setValue(selectedRowItems[9].getValue());

                    this.byId('idTotPurVal').setValue(selectedRowItems[10].getValue());
                    this.byId('idSource').setSelectedKey(selectedRowItems[11].getValue());
                    this.byId('idotherFundsources').setValue(selectedRowItems[12].getValue());
                    this.byId('idApplicant').setSelectedKey(selectedRowItems[13].getValue());
                    this.byId('idIsDealing').setSelectedKey(selectedRowItems[14].getValue());
                    this.byId('idProfitLoss').setValue(selectedRowItems[15].getValue());
                    this.byId('idClosingPosition').setValue(selectedRowItems[16].getValue());

                    this.getView().byId("idAddBtn").setVisible(false);
                    this.getView().byId("idUpdateBtn").setVisible(true);
                    this.getView().byId("idCancelBtn").setVisible(true);

                    this.onChangeSalePur();
                }
                else {
                    sap.m.MessageToast.show("Please select any row to Modify");
                }

                // this.getView().byId("idSale").setEnabled(true);
            },

            OnPressCancel: function () {
                this.getView().byId("idAddBtn").setVisible(true);
                this.getView().byId("idUpdateBtn").setVisible(false);
                this.getView().byId("idCancelBtn").setVisible(false);
                this.getView().byId("idModifyBtn").setEnabled(false);
                this.getView().byId("idDeleteItem").setEnabled(false);
                // this.getView().byId("idSale").setEnabled(false);
                this.getView().byId("idTable").removeSelections(true)
                this.resetForm();

            },
            onTableRowSelect: function (oEvent) {

                slectedRowIndex = oEvent.getSource().getSelectedContextPaths()[0].split("/")[3];
                this.getView().byId("idModifyBtn").setEnabled(true);
                this.getView().byId("idDeleteItem").setEnabled(true);
            },

            onDeleteFileItem: function (oEvent) {


                if (oViewModel.oData.Attachment.results.length > 0) {
                    for (var i = 0; i < oViewModel.oData.Attachment.results.length; i++) {
                        var attachFound = false;

                        if (oViewModel.oData.Attachment.results[i].FileName == oEvent.getSource().getFileName()) {
                            oViewModel.oData.Attachment.results.splice(i, 1);
                            saveEvent = true;
                            oModle.setProperty("/sEvent", saveEvent);

                        }

                    }
                }

                oViewModel.refresh();
                oViewModel.updateBindings()


            },

            onPressNext: function () {

                if (saveEvent === true) {                               // uncommented on 28.06.2023

                    this.onChangeSalePur();
                    sap.ui.core.BusyIndicator.show();
                    //Payload for Saving a Draft 

                    for (var i = 0; i < MainData.oData.Shares.results.length; i++) {
                        var dateParts = MainData.oData.Shares.results[i].PurchaseDate.split("/");
                        var MfgDateInput = new Date(+dateParts[2], dateParts[1] - 1, +dateParts[0]);

                        var sMonth = Number(MfgDateInput.getMonth()) + 1;
                        var formattedDate = MfgDateInput.getFullYear() + "-" + sMonth.toString() + "-" + MfgDateInput.getDate() + "T05:30:00";

                        var reqDate = oFormatDate.parse(formattedDate);

                        MainData.oData.Shares.results[i].PurchaseDate = new Date(reqDate);

                        if (MainData.oData.Shares.results[i].ShareType === "Purchase") {

                            MainData.oData.Shares.results[i].SaleProfitLoss = null;
                        }
                    }

                    MainData.oData.Status = "D";
                    MainData.oData.ChildEntity = "Shares";
                    MainData.oData.Reqid = sReqId;

                    oBackEndModel.create("/HeaderSet", MainData.oData, {

                        success: (that._fGetSaveCallSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                }                                                              // uncommented on 28.06.2023
                else {
                    var oRouter = sap.ui.core.UIComponent.getRouterFor(that);
                    oRouter.navTo("Deposit", {
                        sPernr: sPernr,
                        sReqId: sReqId,
                        sBegda: FYBeg,
                        sEndda: FYEnd
                    });
                }
            },

            _fGetSaveCallSuccess: function (oData) {

                sap.ui.core.BusyIndicator.hide();
                sap.m.MessageBox.success("Data Saved Successfully as Draf");
                var oRouter = sap.ui.core.UIComponent.getRouterFor(that);
                oRouter.navTo("Deposit", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });

                // that._onObjectMatched();
                // that.onPressClear();
            },

            onPressBack: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Jewellery", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },


            onpressExport: function (oEvent) {


                var oModel = this.getView().getModel("oViewModel");
                var oExport = new Export({

                    exportType: new ExportTypeCSV({
                        fileExtension: "csv",
                        separatorChar: ",",
                        charset: "utf-8"
                    }),

                    models: oModel,

                    rows: {
                        path: "/Shares/results"
                    },

                    // column definitions with column name and binding info for the content

                    columns: [{
                        name: "Share Type",
                        template: {
                            content: "{ShareType}"
                        }
                    }, {
                        name: "Opening Balance",
                        template: {
                            content: "{OpeningBalanceFy}"
                        }
                    }, {
                        name: "Type of securities",
                        template: {
                            content: "{SecurityType}"
                        }
                    },
                    {
                        name: "other securities",
                        template: {
                            content: "{OtherSecurity}"
                        }
                    },
                    {
                        name: "Purchase/Sale Date",
                        template: {
                            content: "{PurchaseDate}"
                        }
                    },
                    {
                        name: "Shares/Units",
                        template: {
                            content: "{NoOfShares}"
                        }
                    },
                    {
                        name: "Description",
                        template: {
                            content: "{ShareDescrip}"
                        }
                    },
                    {
                        name: "Company Name",
                        template: {
                            content: "{CompanyName}"
                        }
                    },
                    {
                        name: "Held in Name of",
                        template: {
                            content: "{SelfFamMember}"
                        }
                    },
                    {
                        name: "Purchase Value",
                        template: {
                            content: "{EachShareValue}"
                        }
                    },
                    {
                        name: "Total Purchase Value",
                        template: {
                            content: "{TotShareValue}"
                        }
                    },
                    {
                        name: "Source of Funds",
                        template: {
                            content: "{FundsSource}"
                        }
                    },
                    {
                        name: "others Source",
                        template: {
                            content: "{OtherSource}"
                        }
                    },
                    {
                        name: "Is Co. App related",
                        template: {
                            content: "{CorelatedApplicant}"
                        }
                    },
                    {
                        name: "Dealing with Co.",
                        template: {
                            content: "{AppPresentFuture}"
                        }
                    },
                    {
                        name: "Profit/Loss",
                        template: {
                            content: "{SaleProfitLoss}"
                        }
                    }, {
                        name: "Closing position",
                        template: {
                            content: "{ClosingPosShare}"
                        }

                    }]
                });

                console.log(oExport);
                oExport.saveFile("Shares").catch(function (oError) {
                    MessageBox.error("Error when downloading data. ..." + oError);
                }).then(function () {
                    oExport.destroy();
                });
                //   sap.m.MessageBox.success("Downloaded Successfully. Use �Convert Text to Column Property� To convert the text to Column.")
            },

            onPressMain: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Mainview", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },
            onPressLand: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Land", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },

            onPressVeh: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Vehical", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },
            onPressIns: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Insurence", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },
            onPressJew: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Jewellery", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },

            onPressDep: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Deposit", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },
            onPressArt: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Articles", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },
            onPressCredit: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Credit", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },
            onPressLoans: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Loans", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },
            onPressFamily: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Family", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },
            onPressEar: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Earnings", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },
            onPressSources: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Sources", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },
            onPressSumm: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Summary", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },

            onBeforeRendering: function () {
                this.byId('idTable').setModel(oViewModel);
            }


        });
    });
