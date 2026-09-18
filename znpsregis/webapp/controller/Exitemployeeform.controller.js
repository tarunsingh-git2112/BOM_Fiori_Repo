sap.ui.define([
        "sap/ui/core/mvc/Controller",
        "sap/ui/comp/valuehelpdialog/ValueHelpDialog",
        "sap/m/MessageBox",
        "sap/m/Dialog",
        'sap/m/ButtonType',
        "sap/m/Button",
        "sap/m/MessageToast",
        'sap/m/Text',
        "sap/m/Label",
        "sap/m/TextArea",
        "sap/m/library",
        'sap/ui/layout/form/SimpleForm',
    ],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, ValueHelpDialog, MessageBox, Dialog, ButtonType, Button, MessageToast, Text, Label, TextArea, MobileLibrary, SimpleForm) {
        "use strict";
        var oDialog1, sPernr, HOTransferLocalMDL, PLocalHistoryMDL, that, excelContent = [];
        var ButtonType = MobileLibrary.ButtonType;
        return Controller.extend("znpsregis.controller.Exitemployeeform", {
            onInit: function () {

                this.custattacharray = [];
                // this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded"); //intial two column layout
                that = this;
                var obj = {
                    Attachments: [],
                };
                var AttachmentModel = new sap.ui.model.json.JSONModel(obj);
                this.getView().setModel(AttachmentModel, "AttachmentModel");


                var oModel = new sap.ui.model.json.JSONModel();
                this.getView().setModel(oModel, "NpsExitModel");

                HOTransferLocalMDL = new sap.ui.model.json.JSONModel();
                this.getView().setModel(HOTransferLocalMDL, "HOTransferLocalMDL");
                HOTransferLocalMDL.setSizeLimit("10000");

                PLocalHistoryMDL = new sap.ui.model.json.JSONModel();
                this.getView().setModel(PLocalHistoryMDL, "PLocalHistoryMDL");
                PLocalHistoryMDL.setSizeLimit("10000");

                var ExitLocalMDL = new sap.ui.model.json.JSONModel([]);
                this.getView().setModel(ExitLocalMDL, "ExitLocalMDL");
                ExitLocalMDL.setSizeLimit("10000");
                this.getView().getModel("ExitLocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("ExitLocalMDL").setProperty("/exitFullScreen", false);

                this.getOwnerComponent().getRouter().getRoute('Exitemployeeform').attachPatternMatched(this._onObjectMatched, this);
            },
            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                // oGlobalModel = this.getView().getModel("oGlobalModel");
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("ExitLocalMDL").setProperty("/fullScreen", false);
                this.getView().getModel("ExitLocalMDL").setProperty("/exitFullScreen", true);
                // this.getOwnerComponent().getRouter().navTo("tourReq");
            },
            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("ExitLocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("ExitLocalMDL").setProperty("/exitFullScreen", false);
            },
            handleClose: function () {
                var sLayout = "OneColumn";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
            },
            _onObjectMatched: function () {
                this.getView().byId("idPFNo").setValue("");
                this.getView().byId("idPfDetails").setVisible(false);
                this.getView().byId("idAttachment").setVisible(false);
                this.getView().byId("idApply").setVisible(true);
                this.getView().byId("idEdit").setVisible(false);
                this.getView().byId("idPFNo").setEditable(true);
                this.getView().byId("idCancel").setVisible(false);
                this.getView().byId("idSubmit").setVisible(false);
                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    if (fnGetuser !== "DEFAULT_USER") {
                        this.PfNo = fnGetuser.substring(2, 7);
                        this.otherPernr = "";
                    } else {
                        //this.PfNo = "16893";
                        this.otherPernr = "";
                        // "14295";
                        // "25265";
                    }
                } else {
                    //this.PfNo = "37507";
                    // "15440";
                    this.otherPernr = "";
                }
                this.getCall();
            },
            getCall: function () {
                this.getOwnerComponent().getModel("exitEmployeeService").read("/NPSExitSet(RequestedByPernr='" + this.PfNo + "',Pernr='" + this.otherPernr + "',Reqid='')", {
                    urlParameters: {
                        "$expand": "Attachment"
                    },
                    success: function (oData, response) {
                        //sPernr=24080;
                        sPernr = oData.RequestedByPernr;
                        var url = window.location.href.split('#')[0];

                        that.getView().getModel("NpsExitModel").setProperty("/", oData);
                        that.getView().getModel("NpsExitModel").refresh(true);
                        that.getView().getModel("NpsExitModel").refresh(true);
                        that.fnReadHistory();

                    }.bind(this),
                    error: function (error, response) {
                        var oMes = "Something went wrong while fetching the data,Please try again";
                        if (!!error.responseText) {
                            var oText = JSON.parse(error.responseText);
                            if (!!oText.error) {
                                oMes = oText.error.message.value
                            }
                        }
                        sap.m.MessageBox.error(oMes);
                    }.bind(this)
                });

            },

            fnPfChange: function () {
                // this.getView().byId("idPfDetails").setVisible(true);
                var AttachModel = new sap.ui.model.json.JSONModel({
                    DocumentTypes: [{
                            DocumentType: "Upload ISS-1 Form",
                            EnableDelete: false,
                        },
                        {
                            DocumentType: "PAN Card",
                            EnableDelete: false,
                        },
                        {
                            DocumentType: "PRAN Card",
                            EnableDelete: false,
                        },
                        {
                            DocumentType: "Adhar Card",
                            EnableDelete: false,
                        },
                        {
                            DocumentType: "Bank Account Details cancelled cheque or bank pass book",
                            EnableDelete: false,
                        },
                        {
                            DocumentType: "Other Form",
                            EnableDelete: false,
                        }

                    ],
                });
                this.getView().setModel(AttachModel, "AttachModel");
                this.otherPernr = this.getView().byId("idPFNo").getValue();
                if (this.otherPernr === "" || /[0-9]/.test(this.otherPernr) === false) {
                    sap.m.MessageBox.error("Please Enter Pf Number");
                } else if (this.otherPernr.startsWith("0") === true) {
                    sap.m.MessageBox.error("Please Enter Pf Number");
                } else if (this.otherPernr < 27000) {
                    sap.m.MessageBox.error("Please Enter valid Pf Number");
                } else {
                    sap.ui.core.BusyIndicator.show();
                    this.getView().getModel("NpsExitModel").setProperty("/Pernr", this.otherPernr);
                    this.getOwnerComponent().getModel("exitEmployeeService").read("/NPSExitSet(RequestedByPernr='" + this.PfNo + "',Pernr='" + this.otherPernr + "',Reqid='')", {
                        urlParameters: {
                            "$expand": "Attachment"
                        },
                        success: function (oData, response) {
                            sap.ui.core.BusyIndicator.hide();
                            this.getView().byId("idApply").setVisible(false);
                            this.getView().byId("idEdit").setVisible(true);
                            this.getView().byId("idPFNo").setEditable(false);
                            this.getView().getModel("NpsExitModel").setProperty("/", oData);
                            this.getView().getModel("NpsExitModel").refresh(true);
                            this.getView().getModel("HOTransferLocalMDL").setData(oData.Attachment.results);
                            this.getView().byId("idPfDetails").setVisible(true);
                            this.getView().byId("idAttachment").setVisible(true);
                            // if(oData.PranN0 === ""){
                            //     this.getView().byId("idCancel").setVisible(false);
                            //     this.getView().byId("idSubmit").setVisible(false);
                            // }else{
                            this.getView().byId("idCancel").setVisible(true);
                            this.getView().byId("idSubmit").setVisible(true);
                            // }
                        }.bind(this),
                        error: function (error, response) {
                            sap.ui.core.BusyIndicator.hide();
                            var oMes = "Something went wrong while fetching the data,Please try again";
                            if (!!error.responseText) {
                                var oText = JSON.parse(error.responseText);
                                if (!!oText.error) {
                                    oMes = JSON.parse(error.responseText).error.message.value;
                                }
                            }
                            sap.m.MessageBox.error(oMes);
                            this.getView().byId("idCancel").setVisible(false);
                            this.getView().byId("idSubmit").setVisible(false);
                            this.getView().byId("idApply").setVisible(true);
                            this.getView().byId("idEdit").setVisible(false);
                            this.getView().byId("idPFNo").setEditable(true);
                            this.getView().byId("idPfDetails").setVisible(false);
                            this.getView().byId("idAttachment").setVisible(false);
                        }.bind(this)
                    });

                }

            },
            onPressEdit: function () {
                this.getView().byId("idApply").setVisible(true);
                this.getView().byId("idEdit").setVisible(false);
                this.getView().byId("idPFNo").setEditable(true);
            },
            onPressAttach: function (oEvent) {
                var doctype = oEvent
                    .getSource()
                    .getBindingContext("AttachModel")
                    .getObject().DocumentType;
                var identi;
                switch (doctype) {
                    case "Upload ISS-1 Form":
                        identi = "Upload ISS-1 Form";
                        break;
                    case "PAN Card":
                        identi = "PAN Card";
                        break;
                    case "PRAN Card":
                        identi = "PRAN Card";
                        break;
                    case "Adhar Card":
                        identi = "Adhar Card";
                        break;
                    case "Bank Account Details cancelled cheque or bank pass book":
                        identi = "Bank Account Details";
                        break;
                    case "Other Form":
                        identi = "Other Form";
                        break;

                    default:
                }
                that.DocType = identi;
                this.path = oEvent
                    .getSource()
                    .getBindingContext("AttachModel")
                    .getPath();
                var Atachflag = this.getView()
                    .getModel("AttachModel")
                    .getProperty(this.path).Attachment;
                if (Atachflag === "true") {
                    var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                        .length;
                    sap.m.MessageBox.error("Allow only one Attachment", {
                        styleClass: bCompact ? "sapUiSizeCompact" : "",
                    });
                    return;
                }

                if (!this._AttacmentDialog) {
                    this._AttacmentDialog = sap.ui.xmlfragment(
                        "Attach",
                        "znpsregis.Fragment.CustomAttachments",
                        this
                    );
                    this.getView().addDependent(this._AttacmentDialog);
                }
                this._AttacmentDialog.open();
            },
            onDeleteFile: function (oEvent) {
                var path = oEvent.getSource().getBindingContext("AttachModel").getPath();
                var accModel = this.getView().getModel("AttachmentModel");
                var accData = accModel.getData();
                for (var i in accData) {
                    var name = this.getView().getModel("AttachModel").getProperty(path + "/FileName");
                    if (accData[i].Fname === name) {
                        accData.splice(i, 1);
                    }
                }
                this.getView().getModel("AttachModel").setProperty(path + "/FileName", "");
                this.getView().getModel("AttachModel").setProperty(path + "/EnableDelete", false);
                this.getView().getModel("AttachModel").setProperty(path + "/EnableAttach", true);

            },
            onAttachmentPress: function (oEvent) {
                var oUploadCollection = oEvent.getSource();
                // Header Token
                var oCustomerHeaderToken = new sap.m.UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: "securityTokenFromModel",
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);

                //files with same name - not allowed
                var fileContent =
                    oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
                var uploadedFileNam = fileContent.name;
                var UI_items = oEvent.getSource().getItems();
                for (var a = 0; a < UI_items.length; a++) {
                    if (uploadedFileNam == UI_items[a].getFileName()) {
                        var msg =
                            "Files cannot be uploaded with same name. Please rename the file and try uploading again";
                        MessageBox.success(msg, {
                            title: "Information",
                        });
                        oEvent.getSource().removeItem(a);
                        return;
                    }
                }

                excelContent = [];
                if (
                    window.File &&
                    window.FileReader &&
                    window.FileList &&
                    window.Blob
                ) {
                    this.handleFileSelect(oEvent);
                } else {}
            },
            onFileDeleted: function (oEvent) {
                this.deleteItemById(oEvent.getParameter("documentId"));
            },

            onStartUpload: function (oEvent) {
                var oUploadCollection = this.getView().byId("UploadCollection");
                var cFiles = oUploadCollection.getItems().length;
                if (cFiles > 0) {
                    oUploadCollection.upload();
                }
            },

            onBeforeUploadStarts: function (oEvent) {
                var oSlug = new UploadCollectionParameter({
                    name: "slug",
                    value: oEvent.getParameter("fileName"),
                });
                oEvent.getParameters().addHeaderParameter(oSlug);
            },

            onUploadComplete: function (oEvent) {
                var FileName = oEvent.getParameter("files")[0].fileName;
                var oUploadCollection = this.getView().byId("UploadCollection");
                for (var i = 0; i < oUploadCollection.getItems().length; i++) {
                    if (
                        oUploadCollection.getItems()[i].getFileName() === sUploadedFileName
                    ) {
                        oUploadCollection.removeItem(oUploadCollection.getItems()[i]);
                        break;
                    }
                }
            },

            onSelectChange: function (oEvent) {
                var oUploadCollection = this.getView().byId("UploadCollection");
                oUploadCollection.setShowSeparators(
                    oEvent.getParameters().selectedItem.getProperty("key")
                );
            },
            onChangeFile: function (oEvent) {
                var oUploadCollection = oEvent.getSource();
                excelContent = [];
                if (
                    window.File &&
                    window.FileReader &&
                    window.FileList &&
                    window.Blob
                ) {
                    this.handleFileSelect(oEvent);
                } else {}

            },
            handleFileSelect: function (evt) {
                var ftype1;
                var filedata = [];
                var j = 0;
                var files = evt.getParameters().files;
                for (var i = 0; i < files.length; i++) {
                    var file = files[i];
                    var reader = new FileReader();
                    var Linum = j;
                    var fname = file.name;
                    var ftype = file.type;
                    if (ftype === "image/jpeg") {
                        ftype1 = "image/jpg";
                    } else if (
                        ftype ===
                        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                    ) {
                        ftype1 = ".xlsx";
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
                            Linum: Linum.toString(),
                            Fname: fname.toString(),
                            Ftype: ftype1.toString(),
                            Fdata: base64,
                            MimeType: ftype,
                            DocType: that.DocType
                        };
                        filedata.push(xfdata);
                        excelContent.push(filedata);
                        // aUploadedAtttachArray.push(xfdata);
                        var oModel = that.getView().getModel("AttachmentModel");
                        var oModelData = oModel.getData().Attachments;
                        oModelData.push(xfdata);
                    };
                    if (FileReader.prototype.readAsBinaryString === undefined) {
                        FileReader.prototype.readAsBinaryString = function (fileData) {
                            var binary = "";
                            var pt = this;
                            var reader = new FileReader();
                            reader.onload = function (readerEvt) {
                                var bytes = new Uint8Array(reader.result);
                                var length = bytes.byteLength;
                                for (var i = 0; i < length; i++) {
                                    binary += String.fromCharCode(bytes[i]);
                                }
                                pt.content = binary;
                                $(pt).trigger("onload");
                            };
                            reader.readAsArrayBuffer(fileData);
                            excelContent.push(filedata);
                        };
                    }
                    reader.readAsBinaryString(file);
                    j = j + 1;
                }
            },
            handleSaveAttachments: function (oEvent) {
                this.custattacharray.push({
                    path: this.path,
                });
                var oUploadCollection = sap.ui.core.Fragment.byId(
                    "Attach",
                    "UploadCollection"
                );
                var Data = oUploadCollection.FUEl.files[0];

                var oDataModel = this.getView().getModel();
                if (this.doctype === "Photograph of the Pensioner") {
                    if (Data.type.substring(0, 5) !== "image") {
                        var sMessage = "Please select a valid image";
                        var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                            .length;
                        sap.m.MessageBox.error(sMessage, {
                            styleClass: bCompact ? "sapUiSizeCompact" : "",
                        });
                        return;
                    }

                    var oUploadCollection = sap.ui.core.Fragment.byId(
                        "Attach",
                        "UploadCollection"
                    );
                    var Data = oUploadCollection.FUEl.files[0];
                    var path = URL.createObjectURL(Data);
                    this.image.setSrc(path);
                }


                var attachments = [];
                attachments.push(Data);

                var pernr = this.getView().getModel("NpsExitModel").getProperty("/Pernr");
                oUploadCollection.setValue("");
                this._AttacmentDialog.close();

                this.getView()
                    .getModel("AttachModel")
                    .setProperty(this.path + "/FileName", attachments[0].name);

                this.getView()
                    .getModel("AttachModel")
                    .setProperty(this.path + "/EnableDelete", true);
                this.getView()
                    .getModel("AttachModel")
                    .setProperty(this.path + "/EnableAttach", false);
            },
            handleCloseAttachments: function () {
                var oUploadCollection = sap.ui.core.Fragment.byId(
                    "Attach",
                    "UploadCollection"
                );
                oUploadCollection.setValue("");
                this._AttacmentDialog.close();
            },
            onSave: function () {
                this.Type = "D";
                this.onCreateRequest();
            },
            onPressPreview: function () {
                this.Type = "P";
                this.onCreateRequest();
            },
            onSubmit: function () {
                this.Type = "S";
                if (this.validateAttachment()) {
                    this.onCreateRequest();
                }
            },
            validateAttachment: function () {
                var data = this.getView().getModel("AttachModel").getData().DocumentTypes;
                var flag = false;
                for (var i in data) {
                    switch (data[i].DocumentType) {
                        case "Upload ISS-1 Form":
                            if (!data[i].FileName) {
                                var sMessage =
                                    "Please upload Upload ISS-1 Form";
                                var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                                    .length;
                                sap.m.MessageBox.error(sMessage, {
                                    styleClass: bCompact ? "sapUiSizeCompact" : "",
                                });
                                flag = true;
                                return false;
                            } else {
                                break;
                            }
                            case "Bank Account Details cancelled cheque or bank pass book":
                                if (!data[i].FileName) {
                                    var sMessage =
                                        "Please upload Bank Account Details cancelled cheque or bank pass book";
                                    var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                                        .length;
                                    sap.m.MessageBox.error(sMessage, {
                                        styleClass: bCompact ? "sapUiSizeCompact" : "",
                                    });
                                    flag = true;
                                    return false;
                                } else {
                                    break;
                                }
                                // case "Other Form":
                                //     if (!data[i].FileName) {
                                //       var sMessage =
                                //         "Please upload Other Form";
                                //       var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                                //         .length;
                                //       sap.m.MessageBox.error(sMessage, {
                                //         styleClass: bCompact ? "sapUiSizeCompact" : "",
                                //       });
                                //       flag = true;
                                //       return false;
                                //     } else {
                                //       break;
                                //     }
                                case "PAN Card":
                                    if (!data[i].FileName) {
                                        var sMessage =
                                            "Please Upload PAN Card";
                                        var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                                            .length;
                                        sap.m.MessageBox.error(sMessage, {
                                            styleClass: bCompact ? "sapUiSizeCompact" : "",
                                        });
                                        flag = true;
                                        return false;
                                    } else {
                                        break;
                                    }

                                    case "PRAN Card":
                                        if (!data[i].FileName) {
                                            var sMessage =
                                                "Please Upload PRAN Card";
                                            var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                                                .length;
                                            sap.m.MessageBox.error(sMessage, {
                                                styleClass: bCompact ? "sapUiSizeCompact" : "",
                                            });
                                            flag = true;
                                            return false;
                                        } else {
                                            break;
                                        }
                                        case "Adhar Card":
                                            if (!data[i].FileName) {
                                                var sMessage =
                                                    "Please upload Adhar Card";
                                                var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                                                    .length;
                                                sap.m.MessageBox.error(sMessage, {
                                                    styleClass: bCompact ? "sapUiSizeCompact" : "",
                                                });
                                                flag = true;
                                                return false;
                                            } else {
                                                break;
                                            }

                    }

                }
                if (flag) {
                    return false;
                } else {

                    return true;
                }
            },
            onSubmit: function () {
                debugger;
                if (!this.oConfirmDialog) {
                    this.oConfirmDialog = new sap.m.Dialog({
                        type: DialogType.Message,
                        title: "Confirm",
                        content: [
                            new sap.m.Text({
                                text: "Are you sure do you want to submit the request ?",
                            })
                        ],
                        beginButton: new sap.m.Button({
                            type: ButtonType.Emphasized,
                            text: "Ok",
                            press: function () {

                                this.fnValidateSubmit();
                                this.oConfirmDialog.close();
                            }.bind(this)
                        }),
                        endButton: new sap.m.Button({
                            text: "Cancel",
                            press: function () {
                                this.oConfirmDialog.close();
                            }.bind(this)
                        })
                    });
                }

                this.oConfirmDialog.open();




            },
            fnValidateSubmit: function () {
                if (this.validateAttachment()) {

                    this.onCreateRequest();

                }

            },

            onCreateRequest: function () {

                //               var NpsExitModel = this.getView().getModel("NpsExitModel");
                //               if(NpsExitModel.getProperty("/ExistCboRegNo") ===""){
                //                 this.getView().byId("idexistpran").setValueState("Error");
                //                 sap.m.MessageBox.error("Please fill Mandatory values");
                //         }
                // else{
                this.getView().byId("idexistpran").setValueState("None");
                sap.ui.core.BusyIndicator.show(0);
                var otherPernr = this.getView()
                    .getModel("NpsExitModel")
                    .getProperty("/Pernr");
                var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss",
                });
                this.RequestId = this.getView()
                    .getModel("NpsExitModel")
                    .getProperty("/RequestId");
                if (!this.RequestId) {
                    this.RequestId = "EXT" + oDateTimeInstance.format(new Date()) + otherPernr;
                }

                var SubModel = this.getView().getModel("NpsExitModel");
                var jModel = new sap.ui.model.json.JSONModel();
                var sData = SubModel.getJSON();
                jModel.setJSON(sData);
                jModel.oData.ExitDate = new Date(jModel.oData.ExitDate);
                delete jModel.oData.PranN0Vs;
                jModel.oData.Reqid = this.RequestId;

                //Attachments
                var oUploadCollection = this.getView().byId("UploadCollection");
                var cFiles = oUploadCollection.getItems().length;
                var uploadInfo = cFiles + " file(s)";
                //Remove deleted Attachments
                var UI_items = oUploadCollection.getItems();
                var oModelData = this.getView().getModel("AttachmentModel").getData();

                //final attachment list - to be pushed with payload
                // jModel.oData.RetirementDate = "";
                var oModel = this.getView().getModel("AttachmentModel");
                var oModelData = oModel.getData().Attachments;
                var aFinalAttachArray = [];
                for (var k = 0; k < oModel.getData().Attachments.length; k++) {
                    var oDatTime1 = new Date();
                    var oFormatTime = sap.ui.core.format.DateFormat.getDateTimeInstance({
                        pattern: "PThh'H'mm'M'ss'S'",
                    });
                    var oDate = oDatTime1;
                    var oTime = oFormatTime.format(oDatTime1);
                    var aAttachObj = {
                        CreateDate: oDate,
                        CreateTime: oTime,
                        Pernr: otherPernr,
                        Reqid: this.RequestId,
                        NpsType: this.getView().getModel("oGlobalModel").getProperty("/btnText"),
                        FileName: oModelData[k].Fname,
                        Value: oModelData[k].Fdata,
                        IdType: oModelData[k].DocType,
                        MimeType: oModelData[k].Ftype,
                        Uri: "",
                    };
                    aFinalAttachArray.push(aAttachObj);
                }
                jModel.oData.Attachment = aFinalAttachArray;
                this.getView()
                    .getModel("exitEmployeeService")
                    .create("/NPSExitSet", jModel.oData, {
                        success: function (oData, response) {
                            debugger;
                            sap.ui.core.BusyIndicator.hide();
                            sap.m.MessageBox.show("Request has been created.");
                            that.getView().getModel("AttachModel").setData([]);
                            this.getView().byId("idCancel").setVisible(false);
                            this.getView().byId("idSubmit").setVisible(false);
                            this.getView().byId("idPfDetails").setVisible(false);
                            this.getView().byId("idAttachment").setVisible(false);
                            this.getView().byId("idPFNo").setValue(" ");
                            this.getView().byId("idPFNo").setEditable(true);
                            this.getView().byId("idApply").setVisible(true);
                            this.getView().byId("idEdit").setVisible(false);
                            var AttachModel = new sap.ui.model.json.JSONModel({
                                DocumentTypes: [{
                                        DocumentType: "Upload ISS-1 Form",
                                        EnableDelete: false,
                                    },
                                    {
                                        DocumentType: "PAN Card",
                                        EnableDelete: false,
                                    },
                                    {
                                        DocumentType: "PRAN Card",
                                        EnableDelete: false,
                                    },
                                    {
                                        DocumentType: "Adhar Card",
                                        EnableDelete: false,
                                    },
                                    {
                                        DocumentType: "Bank Account Details cancelled cheque or bank pass book",
                                        EnableDelete: false,
                                    },
                                    {
                                        DocumentType: "Other Form",
                                        EnableDelete: false,
                                    }

                                ],
                            });
                            this.getView().setModel(AttachModel, "AttachModel");
                            that.fnReadHistory();
                        }.bind(this),
                        error: function (oError) {
                            sap.ui.core.BusyIndicator.hide();
                            this.getView().byId("idCancel").setVisible(false);
                            this.getView().byId("idSubmit").setVisible(false);
                            sap.m.MessageBox.error(JSON.parse(oError.responseText).error.message.value);
                        }.bind(this),
                    });

                // }

            },
            dateForSap: function (inDate) {
                var tdDt = new Date(inDate);
                var h = tdDt.getUTCHours();
                var min = tdDt.getUTCMinutes() + 1;
                var sec = tdDt.getUTCSeconds() + 1;

                var uDtYyyy = '';
                var year = '';
                var mth = '';
                var day = '';
                var month = '';
                var fDay = '';
                year = tdDt.getFullYear();
                mth = tdDt.getMonth();
                day = tdDt.getDate();

                if (mth < 10) {
                    month = (+(mth) + 1);
                    if (month < 10) {
                        month = "0" + month;
                    }
                } else
                    month = "" + (+(mth) + 1);
                if (day < 10)
                    fDay = '0' + day;
                else
                    fDay = "" + day;
                uDtYyyy = year + "-" + month + "-" + fDay;

                var outDate = uDtYyyy + "T" + h + ":" + min + ":" + sec;
                return outDate;
            },

            onPressCancel: function () {
                this.fnPfChange();
            },

            fnExitPran: function () {
                var PranAssociation = this.getView().byId("idCBO").getValue().length;
                if (PranAssociation > 9) {
                    sap.m.MessageBox.error("Existing PRAN association  CBO/POP Reg. No length should not be more than 9");

                } else {
                    this.fnValidateForm();
                }

            },
            fnReadHistory: function () {
                sap.ui.core.BusyIndicator.show();
                var mParameters = {};
                var oFilter = new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, this.PfNo);
                mParameters.filters = [oFilter];
                mParameters.success = function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        this.getView().getModel("PLocalHistoryMDL").setData(oData);
                    }.bind(this),
                    mParameters.error = function (err) {
                        sap.m.MessageToast.show(JSON.parse(err.responseText).error.message.value);
                    }
                this.getOwnerComponent().getModel("exitEmployeeService").read("/HistorySet", mParameters);

            },
            onAddAttach: function () {
                var Model = this.getView().getModel("AttachModel").getData();
                if (Model === undefined) {
                    this.getView().getModel("AttachModel").setData([]);
                }
                Model.DocumentTypes.push({
                    DocumentType: "Others",
                    EnableAttach: true,
                    FileName: "",
                    EnableDelete: false
                });
                this.getView().getModel("AttachModel").setData(Model);
            },

            onDeleteAttach: function () {
                var selectedItem = this.getView()
                    .byId("UploadCollection")
                    .getSelectedItem()
                    .getBindingContext("AttachModel")
                    .getPath()
                    .split("/")[2];
                var fileName = this.getView()
                    .byId("UploadCollection")
                    .getSelectedItem()
                    .getBindingContext("AttachModel")
                    .getObject().DocumentType;
                if (fileName == "Others") {
                    var oModel = this.getView().getModel("AttachModel");
                    var oData = oModel.getData();
                    oData.DocumentTypes.splice(selectedItem, 1);
                    this.getView().getModel("AttachModel").setData(oData);
                } else {
                    var sMessage = "Mandatory documents can't be deleted";
                    var bCompact = !!this.getView().$().closest(".sapUiSizeCompact")
                        .length;
                    sap.m.MessageBox.error(sMessage, {
                        styleClass: bCompact ? "sapUiSizeCompact" : "",
                    });
                }
            },
            changeSection: function (oEvent) {
                debugger;
                var oSelectedsection = oEvent.getSource().getSelectedSection();
                if (oSelectedsection.includes("idHistorySection") === true) {
                    this.getView().byId("idCancel").setVisible(false);
                    this.getView().byId("idSubmit").setVisible(false);
                } else if (this.getView().byId("idEdit").getValue() === "" && this.getView().byId("idPfDetails").getVisible() === false) {
                    this.getView().byId("idCancel").setVisible(false);
                    this.getView().byId("idSubmit").setVisible(false);
                } else {
                    this.getView().byId("idCancel").setVisible(true);
                    this.getView().byId("idSubmit").setVisible(true);
                }
            },

            onValueHelpPernr: function (oEvent) {
                sap.ui.core.BusyIndicator.show();
                this.theTokenInput = this.getView().byId(oEvent.getParameter("id"));
                this.aKeys = ["CODE"];
                this.aDescr = ["TEXT"];
                this.aBranch = ["Zbranch"];

                var oValueHelpDialog = new ValueHelpDialog({
                    basicSearchText: "",
                    title: "Select PF Number",
                    supportMultiselect: true,
                    supportRanges: false,
                    supportRangesOnly: false,
                    key: this.aKeys[0],
                    descriptionKey: this.aDescr[0],
                    // stretch: sap.ui.Device.system.phone,
                    resizable: true,
                    draggable: true,
                    contentWidth: "200px",
                    supportMultiselect: false,
                    ok: function (oControlEvent) {
                        var aTokens = oControlEvent.getParameter("tokens")[0].getKey();
                        this.getView().byId("idPFNo").setValue(aTokens);
                        // this.theTokenInput.setValue(oControlEvent.getParameters("tokens").tokens[0].getProperty("key"));

                        oValueHelpDialog.close();
                    }.bind(this),

                    cancel: function (oControlEvent) {
                        oValueHelpDialog.close();
                    },

                    selectionChange: function (oControlEvent) {
                        var aTokens = oControlEvent.getParameter("tokens");
                    },

                    afterClose: function () {
                        oValueHelpDialog.destroy();
                    }
                });
                var oColModel = new sap.ui.model.json.JSONModel();
                oColModel.setData({
                    cols: [{
                            label: "PF Number",
                            template: "CODE"
                        }, {
                            label: "Name",
                            template: "TEXT"
                        },
                        {
                            label: "Branch",
                            template: "Zbranch"
                        }
                    ]
                });
                oValueHelpDialog.getTable().setModel(oColModel, "columns");
                var oBackEndModel = this.getOwnerComponent().getModel("exitEmployeeService");
                oValueHelpDialog.getTable().setEnableSelectAll(false);
                oValueHelpDialog.getTable().setMinAutoRowCount(6);



                oBackEndModel.callFunction(
                    "/PernrF4", {
                        method: "GET",
                        urlParameters: {
                            Pernr: this.PfNo,
                            Search: ""

                        },

                        success: function (oData, response) {
                            sap.ui.core.BusyIndicator.hide();
                            var json = new sap.ui.model.json.JSONModel(oData);
                            oValueHelpDialog.getTable().setModel(json);
                            oValueHelpDialog.getTable().bindAggregation("rows", {
                                path: "/results",
                                template: oValueHelpDialog.getTable().getModel("columns").oData.cols
                            });


                            // oValueHelpDialog.setTokens(this.getView().byId("idSelPernr").getTokens()); //remember selection of selected pernr's from screen
                            oValueHelpDialog.update(); //refresh the table with final selected values

                            // oValueHelpDialog.getTable().addSelectionInterval(1,1);
                        }.bind(this),

                        error: function (oError) {
                            sap.ui.core.BusyIndicator.hide();
                        }.bind(this)

                    });

                var oFilterBar = new sap.ui.comp.filterbar.FilterBar({
                    advancedMode: true,
                    filterBarExpanded: false,
                    showGoOnFB: false,
                    searchEnabled: true,
                    showFilterConfiguration: false,
                    useToolbar: true
                });
                if (oFilterBar.setBasicSearch) {
                    oFilterBar.setBasicSearch(new sap.m.SearchField({
                        showSearchButton: true,
                        placeholder: "Search",
                        search: function (event) {
                            this.aSearch = event.getSource().getValue();
                            var oBackEndModel = this.getOwnerComponent().getModel("exitEmployeeService");
                            sap.ui.core.BusyIndicator.show(0);

                            oBackEndModel.callFunction(
                                "/PernrF4", {
                                    method: "GET",
                                    urlParameters: {
                                        Pernr: this.PfNo,
                                        Search: this.aSearch
                                    },

                                    success: function (oData, response) {
                                        sap.ui.core.BusyIndicator.hide();
                                        var json = new sap.ui.model.json.JSONModel(oData);
                                        oValueHelpDialog.getTable().setModel(json);
                                        oValueHelpDialog.getTable().bindAggregation("rows", {
                                            path: "/results",
                                            template: oValueHelpDialog.getTable().getModel("columns")
                                        });

                                        // oValueHelpDialog.setTokens(this.getView().byId("idSelPernr").getTokens()); //setting of not token req. as user may not click confirm button
                                        oValueHelpDialog.update(); //refresh the table with selected values post filter

                                    }.bind(this),

                                    error: function (oError) {
                                        sap.ui.core.BusyIndicator.hide();
                                    }.bind(this)

                                });

                        }.bind(this)

                    }));
                }
                oValueHelpDialog.setFilterBar(oFilterBar);
                oValueHelpDialog.open();
                oValueHelpDialog.update();
            },
            onLiveSearchTable: function (oEvent) {
                debugger;
                var aFilter = [];
                var orFilter = [];
                var sValue = oEvent.getParameters().newValue.trim();
                if (sValue !== "") {
                    orFilter.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.Contains, sValue));
                    //  orFilter.push(new sap.ui.model.Filter("Name", sap.ui.model.FilterOperator.Contains, sValue));
                    orFilter.push(new sap.ui.model.Filter("Reqid", sap.ui.model.FilterOperator.Contains, sValue));
                    orFilter.push(new sap.ui.model.Filter("Remarks", sap.ui.model.FilterOperator.Contains, sValue));
                    orFilter.push(new sap.ui.model.Filter("ExitDate", sap.ui.model.FilterOperator.Contains, sValue));
                    orFilter.push(new sap.ui.model.Filter("ExistCboRegNo", sap.ui.model.FilterOperator.Contains, sValue));
                    orFilter.push(new sap.ui.model.Filter("ExistCboName", sap.ui.model.FilterOperator.Contains, sValue));
                    orFilter.push(new sap.ui.model.Filter("ClaimStatus", sap.ui.model.FilterOperator.Contains, sValue));
                    orFilter.push(new sap.ui.model.Filter("ClaimDate", sap.ui.model.FilterOperator.Contains, sValue));
                    aFilter.push(new sap.ui.model.Filter(orFilter, false));

                    this.getView().byId("idClaimHistoryTable").getBinding("rows").filter(aFilter);
                } else if (sValue === "") {

                    var filters = [];
                    var aFilter = [];
                    var Pfno = this.PfNo;
                    filters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.Contains, sValue));
                    aFilter.push(new sap.ui.model.Filter(filters, false));
                    //  }
                    filters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, Pfno));
                    this.getView().byId("idClaimHistoryTable").getBinding("rows").filter(aFilter);

                }
            },
            // PRANNo changes 07.07.23 
            onChangePRANNo: function (oEvt) {
                var regex = /^\d{0,12}$/,
                    sVal = oEvt.getSource();
                if (regex.test(this.getView().getModel("NpsExitModel").getProperty("/PranN0"))) {
                    this.getView().getModel("NpsExitModel").setProperty("/PranN0Vs", "None");
                } else {
                    this.getView().getModel("NpsExitModel").setProperty("/PranN0Vs", "Error");
                    sap.m.MessageBox.warning("Please Enter the Number", {
                        title: "Information",
                        actions: [sap.m.MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                sVal.setValue('');
                            }
                        }
                    });
                }
            }
        });
    });